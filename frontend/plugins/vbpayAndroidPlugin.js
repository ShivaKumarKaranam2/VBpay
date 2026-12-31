const {
  AndroidConfig,
  withAndroidManifest,
  withDangerousMod,
  withGradleProperties,
  withMainApplication,
} = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const PAYMENT_PACKAGES = [
  'com.phonepe.app',
  'com.google.android.apps.nbu.paisa.user',
  'net.one97.paytm',
  'in.org.npci.upiapp',
];

function addQueries(manifest) {
  const manifestRoot = manifest.manifest;
  if (!manifestRoot) {
    return;
  }
  manifestRoot.queries ||= [];
  const hasUpiIntent = manifestRoot.queries.some((query) =>
    query.intent?.some((i) => i.data?.some((d) => d.$?.['android:scheme'] === 'upi')),
  );
  if (!hasUpiIntent) {
    manifestRoot.queries.push({
      intent: [
        {
          action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
          data: [{ $: { 'android:scheme': 'upi' } }],
        },
      ],
    });
  }
  let queryGroup = manifestRoot.queries.find((query) => query.package);
  if (!queryGroup) {
    queryGroup = { package: [] };
    manifestRoot.queries.push(queryGroup);
  }
  for (const packageName of PAYMENT_PACKAGES) {
    const existing = queryGroup.package.some(
      (query) => query.$?.['android:name'] === packageName,
    );
    if (!existing) {
      queryGroup.package.push({
        $: { 'android:name': packageName },
      });
    }
  }
}

function addListenerService(manifest) {
  const application = AndroidConfig.Manifest.getMainApplicationOrThrow(manifest);
  application.service ||= [];
  const exists = application.service.some(
    (service) =>
      service.$?.['android:name'] ===
      'com.vbpay.app.native.VBpayNotificationListenerService',
  );
  if (!exists) {
    application.service.push({
      $: {
        'android:name':
          'com.vbpay.app.native.VBpayNotificationListenerService',
        'android:enabled': 'true',
        'android:exported': 'true',
        'android:permission':
          'android.permission.BIND_NOTIFICATION_LISTENER_SERVICE',
      },
      'intent-filter': [
        {
          action: [
            {
              $: {
                'android:name':
                  'android.service.notification.NotificationListenerService',
              },
            },
          ],
        },
      ],
    });
  }
}

const parserSource = `package com.vbpay.app.native

object NotificationParser {
    private val allowedPackages = setOf(
        "com.phonepe.app",
        "com.google.android.apps.nbu.paisa.user",
        "net.one97.paytm",
        "in.org.npci.upiapp"
    )

    fun parse(packageName: String, rawText: String, timestamp: Long): ParsedPayment? {
        if (packageName !in allowedPackages) return null
        val text = rawText.lowercase()
        if (text.contains(Regex("""\\b(otp|one.time.password|verification.code)\\b"""))) {
            return null
        }
        if (!text.contains(Regex("""\\b(debited|credited)\\b"""))) return null

        val amount = Regex("""(?:₹|rs\\.?|inr)\\s*([0-9,]+(?:\\.[0-9]{1,2})?)""")
            .find(text)?.groupValues?.get(1)?.replace(",", "")?.toDoubleOrNull()
            ?: return null
        val merchant = Regex(
            """(?:at|to)\\s+([a-z0-9 &.-]{2,40})""",
            RegexOption.IGNORE_CASE
        ).find(rawText)?.groupValues?.get(1)?.trim()
            ?: Regex(
                """from\\s+([a-z0-9 &.-]{2,40})""",
                RegexOption.IGNORE_CASE
            ).find(rawText)?.groupValues?.get(1)?.trim()
            ?: "Unknown merchant"
        val direction = if ("debited" in text) "debit" else "credit"
        return ParsedPayment(amount, merchant, direction, timestamp)
    }
}

data class ParsedPayment(
    val amount: Double,
    val merchant: String,
    val direction: String,
    val timestamp: Long
)
`;

const serviceSource = `package com.vbpay.app.native

import android.app.Notification
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification

class VBpayNotificationListenerService : NotificationListenerService() {
    override fun onNotificationPosted(notification: StatusBarNotification?) {
        val sbn = notification ?: return
        val extras = sbn.notification.extras
        var rawText = extras.getCharSequence(Notification.EXTRA_TEXT)?.toString()
            ?: extras.getCharSequence(Notification.EXTRA_BIG_TEXT)?.toString()
            ?: return
        val parsed = NotificationParser.parse(
            sbn.packageName,
            rawText,
            sbn.postTime
        )
        rawText = ""
        parsed ?: return
        VBpayNotificationModule.emitParsed(parsed)
    }
}
`;

const moduleSource = `package com.vbpay.app.native

import android.content.Intent
import android.provider.Settings
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule

class VBpayNotificationModule(
    private val context: ReactApplicationContext
) : ReactContextBaseJavaModule(context) {
    override fun getName() = "VBpayNotificationListener"

    @ReactMethod
    fun openSettings() {
        context.startActivity(
            Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        )
    }

    companion object {
        private var reactContext: ReactApplicationContext? = null

        fun emitParsed(parsed: ParsedPayment) {
            val payload = Arguments.createMap().apply {
                putDouble("amount", parsed.amount)
                putString("merchant", parsed.merchant)
                putString("direction", parsed.direction)
                putDouble("timestamp", parsed.timestamp.toDouble())
            }
            reactContext?.emit("VBpayPaymentNotification", payload)
        }

        fun setReactContext(context: ReactApplicationContext) {
            reactContext = context
        }
    }

    init {
        setReactContext(context)
    }
}

private fun ReactApplicationContext.emit(event: String, payload: com.facebook.react.bridge.WritableMap) {
    getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
        .emit(event, payload)
}
`;

const packageSource = `package com.vbpay.app.native

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class VBpayNotificationPackage : ReactPackage {
    override fun createNativeModules(context: ReactApplicationContext): List<NativeModule> =
        listOf(VBpayNotificationModule(context))

    override fun createViewManagers(context: ReactApplicationContext): List<ViewManager<*, *>> =
        emptyList()
}
`;

const parserTestSource = `package com.vbpay.app.native

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class NotificationParserTest {
    @Test
    fun approvedDebitMessageParses() {
        val parsed = NotificationParser.parse(
            "com.phonepe.app",
            "₹250 debited from account at Coffee Shop",
            123
        )
        assertEquals(250.0, parsed?.amount ?: 0.0, 0.0)
        assertEquals("debit", parsed?.direction)
    }

    @Test
    fun otpIsIgnored() {
        assertNull(
            NotificationParser.parse(
                "com.phonepe.app",
                "OTP 123456: ₹250 debited",
                123
            )
        )
    }

    @Test
    fun unrelatedPackageIsIgnored() {
        assertNull(
            NotificationParser.parse(
                "com.whatsapp",
                "₹250 debited at Coffee Shop",
                123
            )
        )
    }

    @Test
    fun unrelatedKeywordIsIgnored() {
        assertNull(
            NotificationParser.parse(
                "com.phonepe.app",
                "Your order is ready at Coffee Shop",
                123
            )
        )
    }
}
`;

function vbpayAndroidPlugin(config, props = {}) {
  const enableNotificationListener =
    props.enableNotificationListener === true;

  config = withGradleProperties(config, (mod) => {
    const props = mod.modResults;
    const idx = props.findIndex(
      (item) =>
        item.type === 'property' &&
        item.key === 'android.enableMinifyInReleaseBuilds',
    );
    if (idx >= 0) {
      props[idx].value = 'false';
    } else {
      props.push({
        type: 'property',
        key: 'android.enableMinifyInReleaseBuilds',
        value: 'false',
      });
    }
    return mod;
  });

  config = withAndroidManifest(config, (mod) => {
    addQueries(mod.modResults);
    if (enableNotificationListener) {
      addListenerService(mod.modResults);
    }
    return mod;
  });

  if (enableNotificationListener) {
    config = withDangerousMod(config, [
      'android',
      async (mod) => {
        const sourceDir = path.join(
          mod.modRequest.platformProjectRoot,
          'app/src/main/java/com/vbpay/app/native',
        );
        fs.mkdirSync(sourceDir, { recursive: true });
        fs.writeFileSync(
          path.join(sourceDir, 'NotificationParser.kt'),
          parserSource,
        );
        fs.writeFileSync(
          path.join(sourceDir, 'VBpayNotificationListenerService.kt'),
          serviceSource,
        );
        fs.writeFileSync(
          path.join(sourceDir, 'VBpayNotificationModule.kt'),
          moduleSource,
        );
        fs.writeFileSync(
          path.join(sourceDir, 'VBpayNotificationPackage.kt'),
          packageSource,
        );
        const testDir = path.join(
          mod.modRequest.platformProjectRoot,
          'app/src/test/java/com/vbpay/app/native',
        );
        fs.mkdirSync(testDir, { recursive: true });
        fs.writeFileSync(
          path.join(testDir, 'NotificationParserTest.kt'),
          parserTestSource,
        );
        return mod;
      },
    ]);

    config = withMainApplication(config, (mod) => {
      let contents = mod.modResults.contents;
      if (!contents.includes('VBpayNotificationPackage')) {
        contents = contents.replace(
          'package com.vbpay.app',
          'package com.vbpay.app\n\nimport com.vbpay.app.native.VBpayNotificationPackage',
        );
        contents = contents.replace(
          'PackageList(this).packages.apply {',
          'PackageList(this).packages.apply {\n      add(VBpayNotificationPackage())',
        );
        mod.modResults.contents = contents;
      }
      return mod;
    });
  }

  return config;
}

module.exports = vbpayAndroidPlugin;

import { Component, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export class AppErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>VBpay needs a fresh start</Text>
          <Pressable
            style={styles.button}
            onPress={() => this.setState({ failed: false })}
          >
            <Text style={styles.buttonText}>Retry</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  button: {
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#16A34A',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
});

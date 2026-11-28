/**
 * ErrorBoundary — React class component that catches unhandled render errors.
 *
 * Wraps the entire application (or any subtree) and shows a recovery UI with
 * "Reload Page" and "Go Home" actions when an error is caught, preventing a
 * blank screen.
 *
 * @example
 * ```tsx
 * <ErrorBoundary>
 *   <App />
 * </ErrorBoundary>
 * ```
 */
import { Component, type ReactNode, type ErrorInfo } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './ui/Button';

/** Props accepted by {@link ErrorBoundary}. */
interface Props {
  /** Child components to render when no error has been caught. */
  children: ReactNode;
  /** Optional custom fallback UI to display instead of the default error card. */
  fallback?: ReactNode;
}

/** Internal state tracking whether an error has been caught. */
interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('BreatheWise UI Error caught by boundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="h-8 w-8" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 mb-2">Display Recovery</h1>
            <p className="text-slate-600 text-sm mb-6">
              An unexpected issue occurred while rendering this page.
            </p>
            {this.state.error && (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-left mb-6 text-xs text-red-600 font-mono overflow-auto max-h-32">
                {this.state.error.message}
              </div>
            )}
            <div className="flex gap-3 justify-center">
              <Button
                variant="primary"
                onClick={() => {
                  this.setState({ hasError: false });
                  window.location.reload();
                }}
                icon={<RefreshCw className="h-4 w-4" />}
              >
                Reload Page
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  this.setState({ hasError: false });
                  window.location.href = '/';
                }}
              >
                Go Home
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

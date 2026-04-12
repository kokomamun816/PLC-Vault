import React, { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<Props, State> {
  public state: State;
  public props: Props;

  constructor(props: Props) {
    super(props);
    this.props = props;
    this.state = {
      hasError: false,
      error: null
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let errorMessage = "An unexpected error occurred.";
      
      // Check if it's a Firestore error JSON
      try {
        const message = this.state.error?.message;
        if (!message || message.trim() === "undefined" || typeof message !== 'string') {
          errorMessage = "An undefined error occurred.";
        } else if (message.trim().startsWith('{')) {
          try {
            const parsed = JSON.parse(message);
            if (parsed && typeof parsed === 'object') {
              if (parsed.error && parsed.operationType) {
                errorMessage = `Database error during ${parsed.operationType}: ${parsed.error}`;
              } else if (parsed.error) {
                errorMessage = parsed.error;
              } else {
                errorMessage = message;
              }
            } else {
              errorMessage = message;
            }
          } catch (innerError) {
            // If parsing fails, just use the message as is
            errorMessage = message;
          }
        } else {
          errorMessage = message;
        }
      } catch (e) {
        // Not a JSON error message, use the original message
        errorMessage = this.state.error?.message || errorMessage;
      }

      return (
        <div className="min-h-screen bg-[#E4E3E0] flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white border border-[#141414] p-8 shadow-[8px_8px_0px_0px_rgba(20,20,20,1)]">
            <div className="flex items-center gap-3 mb-6 text-red-600">
              <AlertTriangle className="w-8 h-8" />
              <h2 className="font-serif italic text-2xl">System Error</h2>
            </div>
            
            <p className="text-[#141414]/80 mb-8 font-mono text-sm leading-relaxed">
              {errorMessage}
            </p>

            <button
              onClick={this.handleReset}
              className="w-full flex items-center justify-center gap-2 bg-[#141414] text-[#E4E3E0] py-3 px-4 hover:bg-[#141414]/90 transition-all font-mono uppercase tracking-wider text-xs"
            >
              <RefreshCw className="w-4 h-4" />
              Restart Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

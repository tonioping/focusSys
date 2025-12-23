
import React, { ErrorInfo, ReactNode } from 'react';
import { IconAlertTriangle, IconUndo } from './ui/Icons.tsx';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * ErrorBoundary class to catch rendering errors in the component tree.
 */
// Fix: Explicitly using React.Component ensures the class correctly inherits props and state properties from the React library.
class ErrorBoundary extends React.Component<Props, State> {
  // Use constructor initialization to properly set up state and ensure inheritance is correctly handled by TypeScript.
  constructor(props: Props) {
    super(props);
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
    // Accessing state via this.state which is now correctly identified through extending React.Component.
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B1120] flex items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full bg-slate-900/50 backdrop-blur-xl border border-red-500/20 rounded-3xl p-8 text-center shadow-2xl">
            <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <IconAlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Interruption du Système</h2>
            <p className="text-slate-400 text-sm mb-8 leading-relaxed">
              Une erreur inattendue a interrompu le cycle de rendu. Le moteur de synchronisation a été mis en pause pour protéger vos données.
            </p>
            <div className="bg-black/20 rounded-xl p-4 mb-8 text-left overflow-auto max-h-32">
                <code className="text-[10px] text-red-400 font-mono break-all">
                    {this.state.error?.message || "Erreur de contexte inconnue"}
                </code>
            </div>
            <button 
              onClick={this.handleReset}
              className="w-full flex items-center justify-center gap-2 bg-white text-black font-bold py-3.5 rounded-xl hover:bg-slate-200 transition-all active:scale-95 shadow-lg shadow-white/5"
            >
              <IconUndo className="w-4 h-4" />
              Réinitialiser le Système
            </button>
          </div>
        </div>
      );
    }

    // Fix: Accessing props via this.props which is now correctly recognized by extending React.Component<Props, State>.
    return this.props.children;
  }
}

export default ErrorBoundary;

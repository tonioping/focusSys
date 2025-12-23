
import React, { Component, ErrorInfo, ReactNode } from 'react';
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
 * Inheriting from Component provides the necessary typed context for 'state' and 'props'.
 */
class ErrorBoundary extends Component<Props, State> {
  // Explicitly declare state to resolve TypeScript errors where 'state' is not found on the type.
  public state: State = {
    hasError: false,
    error: null
  };

  // Explicitly declare props to resolve TypeScript errors where 'props' is not found on the type.
  public props: Props;

  constructor(props: Props) {
    // Passing props to super is essential for initializing this.props in class components.
    super(props);
    // Explicit assignment to ensure the property is recognized in all environments.
    this.props = props;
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
    // Accessing state inherited from Component. Explicit declaration above ensures this works in all environments.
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

    // Accessing props inherited from Component.
    return this.props.children;
  }
}

export default ErrorBoundary;

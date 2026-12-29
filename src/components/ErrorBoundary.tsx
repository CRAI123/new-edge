import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Link } from "react-router-dom";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = "/";
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f5f5f7] p-6 text-center">
          <div className="max-w-md w-full p-10 rounded-[2.5rem] bg-white shadow-2xl border border-white/60">
            <div className="w-20 h-20 bg-rose-50 rounded-3xl flex items-center justify-center mx-auto mb-8">
              <AlertTriangle className="w-10 h-10 text-rose-500" />
            </div>
            
            <h1 className="text-2xl font-bold text-[#1d1d1f] mb-4">哎呀，页面出错了</h1>
            <p className="text-[#86868b] mb-8 leading-relaxed">
              很抱歉，程序遇到了一个意外错误。我们已经记录了此问题并会尽快修复。
            </p>
            
            <div className="flex flex-col gap-4">
              <button 
                onClick={() => window.location.reload()}
                className="btn-primary w-full py-4 flex items-center justify-center gap-2 ripple-target"
              >
                <RefreshCw className="w-5 h-5" />
                <span>尝试刷新页面</span>
              </button>
              
              <Link 
                to="/" 
                onClick={this.handleReset}
                className="btn-secondary w-full py-4 flex items-center justify-center gap-2 ripple-target"
              >
                <Home className="w-5 h-5" />
                <span>返回首页</span>
              </Link>
            </div>
            
            {process.env.NODE_ENV === 'development' && (
              <div className="mt-8 p-4 bg-rose-50 rounded-2xl text-left overflow-auto max-h-40">
                <code className="text-xs text-rose-600 font-mono">
                  {this.state.error?.toString()}
                </code>
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

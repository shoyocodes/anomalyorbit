import React from 'react';

export default class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, info: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, info) {
        console.error("ErrorBoundary caught an error", error, info);
        this.setState({ info });
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: '2rem', color: '#ff4444', background: '#111', height: '100vh', overflow: 'auto' }}>
                    <h1 style={{ fontSize: '24px', marginBottom: '1rem' }}>Application Load Error</h1>
                    <p>The UI crashed during rendering. Please tell the assistant this exact error message:</p>
                    <pre style={{ background: '#000', padding: '1rem', marginTop: '1rem', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                        {this.state.error?.toString()}
                    </pre>
                    <pre style={{ background: '#000', padding: '1rem', marginTop: '1rem', fontSize: '12px' }}>
                        {this.state.info?.componentStack}
                    </pre>
                </div>
            );
        }
        return this.props.children;
    }
}

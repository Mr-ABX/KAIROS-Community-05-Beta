
import React, { createContext, useContext, useState, useRef } from 'react';
import { Button } from './Button';

interface ConfirmOptions {
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: 'danger' | 'info';
}

interface ConfirmContextType {
    confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const ConfirmContext = createContext<ConfirmContextType | undefined>(undefined);

export const useConfirm = () => {
    const context = useContext(ConfirmContext);
    if (!context) throw new Error('useConfirm must be used within a ConfirmProvider');
    return context;
};

export const ConfirmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, setState] = useState<ConfirmOptions & { isOpen: boolean } | null>(null);
    const resolveRef = useRef<(value: boolean) => void>(() => {});

    const confirm = (options: ConfirmOptions) => {
        return new Promise<boolean>((resolve) => {
            setState({ ...options, isOpen: true });
            resolveRef.current = resolve;
        });
    };

    const handleClose = (result: boolean) => {
        setState(null);
        resolveRef.current(result);
    };

    return (
        <ConfirmContext.Provider value={{ confirm }}>
            {children}
            {state?.isOpen && (
                <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in" onClick={() => handleClose(false)} />
                    <div className="relative w-full max-w-md bg-[#0c0c0e] border border-zinc-800 rounded-2xl shadow-2xl p-6 animate-in zoom-in-95 duration-200">
                        <div className="mb-4">
                            <h3 className={`text-lg font-black uppercase tracking-tight mb-2 ${state.variant === 'danger' ? 'text-red-500' : 'text-white'}`}>
                                {state.title}
                            </h3>
                            <p className="text-sm text-zinc-400 leading-relaxed">
                                {state.message}
                            </p>
                        </div>
                        <div className="flex justify-end gap-3 pt-4 border-t border-zinc-900">
                            <Button variant="ghost" onClick={() => handleClose(false)} className="text-xs uppercase tracking-widest font-bold">
                                {state.cancelLabel || 'Cancel'}
                            </Button>
                            <Button 
                                variant={state.variant === 'danger' ? 'danger' : 'primary'} 
                                onClick={() => handleClose(true)}
                                className="text-xs uppercase tracking-widest font-bold"
                            >
                                {state.confirmLabel || 'Confirm'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </ConfirmContext.Provider>
    );
};

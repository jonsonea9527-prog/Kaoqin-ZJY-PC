"use client";

import { Toaster as Sonner, ToasterProps } from "sonner@2.0.3";

const ToastWarningIcon = () => (
  <svg
    viewBox="0 0 1024 1024"
    xmlns="http://www.w3.org/2000/svg"
    width={16}
    height={16}
    className="shrink-0"
    aria-hidden
  >
    <path
      d="M512 1024A512 512 0 1 1 512 0a512 512 0 0 1 0 1024zM305.956571 370.395429L447.488 512 305.956571 653.604571a45.568 45.568 0 1 0 64.438858 64.438858L512 576.512l141.604571 141.531429a45.568 45.568 0 0 0 64.438858-64.438858L576.512 512l141.531429-141.604571a45.568 45.568 0 1 0-64.438858-64.438858L512 447.488 370.395429 305.956571a45.568 45.568 0 0 0-64.438858 64.438858z"
      fill="#FF2525"
    />
  </svg>
);

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      position="top-center"
      offset="85px"
      duration={3000}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: 'flex items-center gap-2 rounded-lg shadow-lg',
          title: 'text-sm font-normal',
          description: 'text-sm',
          actionButton: 'bg-zinc-400',
          cancelButton: 'bg-orange-400',
          closeButton: 'bg-lime-400',
        },
        style: {
          background: '#FFFFFF',
          border: 'none',
          boxShadow: '0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)',
          padding: '12px 16px',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          minHeight: '40px'
        },
      }}
      icons={{
        error: <ToastWarningIcon />,
        warning: <ToastWarningIcon />,
        success: (
          <div className="flex items-center justify-center rounded-full shrink-0" style={{ width: '16px', height: '16px', backgroundColor: '#52C41A' }}>
            <span style={{ color: 'white', fontSize: '12px', fontWeight: 'bold', lineHeight: '1' }}>✓</span>
          </div>
        ),
        info: (
          <div className="flex items-center justify-center rounded-full shrink-0" style={{ width: '16px', height: '16px', backgroundColor: '#0189FF' }}>
            <span style={{ color: 'white', fontSize: '12px', fontWeight: 'bold', lineHeight: '1' }}>i</span>
          </div>
        )
      }}
      {...props}
    />
  );
};

export { Toaster };
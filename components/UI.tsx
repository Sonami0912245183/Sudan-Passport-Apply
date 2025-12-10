import React, { InputHTMLAttributes } from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'gold';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', className = '', isLoading, ...props }) => {
  const baseStyle = "w-full py-3.5 px-6 rounded-xl font-bold transition-all duration-300 transform active:scale-95 flex justify-center items-center shadow-md";
  
  const variants = {
    primary: "bg-sudan-green text-white hover:bg-emerald-900 border border-transparent dark:hover:bg-green-800",
    secondary: "bg-gray-200 text-sudan-dark hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600",
    outline: "bg-transparent border-2 border-sudan-green text-sudan-green hover:bg-sudan-green/10 dark:text-green-400 dark:border-green-400 dark:hover:bg-green-900/20",
    gold: "bg-sudan-gold text-white hover:bg-yellow-700 dark:bg-yellow-600"
  };

  return (
    <button className={`${baseStyle} ${variants[variant]} ${className} disabled:opacity-70 disabled:cursor-not-allowed`} disabled={isLoading} {...props}>
      {isLoading ? (
        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : children}
    </button>
  );
};

export const Input: React.FC<InputHTMLAttributes<HTMLInputElement> & { label: string, icon?: React.ReactNode }> = ({ label, icon, className, ...props }) => (
  <div className="mb-4 text-right group">
    <label className="block text-sudan-green text-sm font-bold mb-2 mr-1 group-focus-within:text-sudan-gold transition-colors dark:text-green-400">{label}</label>
    <div className="relative">
      <input 
        className={`appearance-none bg-white border border-gray-300 rounded-xl w-full py-3.5 px-4 ${icon ? 'pr-10 pl-4' : 'px-4'} text-gray-900 placeholder-gray-400 font-medium leading-tight focus:outline-none focus:ring-2 focus:ring-sudan-green focus:border-transparent transition-all shadow-sm dark:bg-gray-800 dark:border-gray-600 dark:text-white dark:placeholder-gray-500 ${className}`} 
        {...props} 
      />
      {/* Icon color changed to Sudan Green for high visibility */}
      {icon && <div className="absolute top-3.5 right-3 text-sudan-green opacity-90 pointer-events-none group-focus-within:opacity-100 group-focus-within:scale-110 transition-all duration-300 dark:text-green-400">{icon}</div>}
    </div>
  </div>
);

export const Card: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-5 dark:bg-gray-800 dark:border-gray-700 ${className}`}>
    {children}
  </div>
);
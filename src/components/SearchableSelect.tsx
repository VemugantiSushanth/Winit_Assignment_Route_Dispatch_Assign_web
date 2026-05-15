import { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown, Check, Loader2 } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SearchableSelectProps {
  options: { id: string; name: string }[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label?: string;
  disabled?: boolean;
  loading?: boolean;
  required?: boolean;
}

const SearchableSelect = ({ 
  options, 
  value, 
  onChange, 
  placeholder, 
  label, 
  disabled, 
  loading,
  required 
}: SearchableSelectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(opt => opt.id === value);
  const filteredOptions = options.filter(opt => 
    opt.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    if (options.length > 0) {
      console.log(`📦 Select [${label}] received ${options.length} options`);
    } else if (!loading) {
      console.warn(`⚠️ Select [${label}] received 0 options`);
    }
  }, [options, label, loading]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="space-y-2" ref={containerRef}>
      {label && (
        <label className="text-sm font-medium text-zinc-400">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      
      <div className="relative">
        <button
          type="button"
          disabled={disabled || loading}
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "w-full bg-slate-50/50 border border-slate-200 rounded-xl py-2.5 px-4 text-left flex items-center justify-between transition-all outline-none",
            isOpen && "ring-2 ring-blue-600/10 border-blue-600",
            disabled && "opacity-50 cursor-not-allowed",
            !selectedOption && "text-slate-300"
          )}
        >
          <span className="truncate text-sm font-medium text-slate-900">{selectedOption ? selectedOption.name : placeholder}</span>
          {loading ? <Loader2 className="animate-spin text-slate-300" size={16} /> : <ChevronDown size={16} className="text-slate-300" />}
        </button>

        {isOpen && (
          <div className="absolute z-[100] w-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl shadow-slate-200/50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-3 border-b border-slate-50 bg-slate-50/30">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all text-slate-900"
                />
              </div>
            </div>
            
            <div className="max-h-60 overflow-y-auto p-1.5 custom-scrollbar bg-white">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onChange(opt.id);
                      setIsOpen(false);
                      setSearchTerm('');
                    }}
                    className="w-full text-left px-4 py-3 rounded-xl hover:bg-blue-50 text-slate-600 hover:text-blue-600 flex items-center justify-between transition-all group"
                  >
                    <span className="truncate text-sm font-medium">{opt.name}</span>
                    {value === opt.id && <Check size={16} className="text-blue-600" />}
                  </button>
                ))
              ) : (
                <div className="py-12 text-center text-sm text-slate-400 italic">
                  No results found
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchableSelect;

import { useState, useRef, useEffect } from 'react';
import { Calendar, Store, Check, Clock } from 'lucide-react';

const TimePicker = ({ label, value, onChange }: { label: string, value: string, onChange: (val: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTime, setSelectedTime] = useState(value);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const slots = [];
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += 30) {
      const hh = h.toString().padStart(2, '0');
      const mm = m.toString().padStart(2, '0');
      slots.push(`${hh}:${mm}`);
    }
  }

  const formatDisplay = (time: string) => {
    if (!time) return '--:--';
    const [h, m] = time.split(':');
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${m} ${ampm}`;
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="flex flex-col items-center relative" ref={dropdownRef}>
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">{label}</span>
      <button 
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between space-x-3 bg-white border rounded-xl px-4 py-2 min-w-[140px] transition-all shadow-sm ${
          isOpen ? 'border-blue-600 ring-2 ring-blue-600/10' : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        <span className="text-sm font-bold text-slate-900">{formatDisplay(selectedTime || value)}</span>
        <Clock size={16} className={isOpen ? 'text-blue-600' : 'text-slate-400'} />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 animate-in fade-in zoom-in-95 duration-200 overflow-hidden flex flex-col">
          <div className="max-h-60 overflow-y-auto p-2 custom-scrollbar grid grid-cols-1 gap-1">
            {slots.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setSelectedTime(slot)}
                className={`text-left px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  selectedTime === slot 
                    ? 'bg-blue-600 text-white' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {formatDisplay(slot)}
              </button>
            ))}
          </div>
          <div className="p-2 border-t border-slate-100 bg-slate-50">
             <button 
               type="button"
               onClick={() => {
                 onChange(selectedTime);
                 setIsOpen(false);
               }}
               className="w-full py-2 bg-blue-600 text-white text-[10px] font-black uppercase rounded-lg shadow-md hover:bg-blue-700 transition-all"
             >
               Confirm Slot
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

const Step3Schedule = ({ formData, setFormData }: any) => {
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const [selectedDays, setSelectedDays] = useState<string[]>(formData.scheduleDays || ['Mon', 'Wed', 'Fri']);

  const toggleDay = (day: string) => {
    const newDays = selectedDays.includes(day)
      ? selectedDays.filter(d => d !== day)
      : [...selectedDays, day];
    setSelectedDays(newDays);
    setFormData({ scheduleDays: newDays });
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 w-full space-y-3 pt-2">
      <div className="px-2">
        <h2 className="text-sm font-bold text-slate-900 tracking-tight">Schedule your time here</h2>
        <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mt-0.5">Configure operational hours and service days below</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-2 flex items-center justify-between shadow-sm whitespace-nowrap relative">
        <div className="px-3 border-r border-slate-100 min-w-[140px] flex-shrink-0">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Route Identity</span>
          <div className="flex items-center space-x-2">
             <span className="text-sm font-bold text-slate-900 truncate max-w-[90px]">{formData.name || 'Untitled'}</span>
             <span className="text-[9px] font-mono bg-slate-50 text-slate-400 px-1.5 py-0.5 rounded border border-slate-100">{formData.code || '---'}</span>
          </div>
        </div>

        <div className="px-3 border-r border-slate-100 flex-shrink-0">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Coverage</span>
          <div className="flex items-center space-x-2 text-sm font-bold text-slate-900">
             <Store size={14} className="text-blue-600" />
             <span>{formData.selectedCustomerIds?.length || 0} Stores</span>
          </div>
        </div>

        <div className="px-3 border-r border-slate-100 flex-shrink-0">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Validity Period</span>
          <div className="flex items-center space-x-2 text-sm font-bold text-slate-900">
             <Calendar size={14} className="text-blue-600" />
             <span className="text-[11px]">{formData.validFrom || 'TBD'} to {formData.validTo || 'TBD'}</span>
          </div>
        </div>

        <div className="px-3 border-r border-slate-100 flex items-center space-x-3 flex-shrink-0">
          <TimePicker label="Start Time" value={formData.startTime} onChange={(val) => setFormData({ startTime: val })} />
          <TimePicker label="End Time" value={formData.endTime} onChange={(val) => setFormData({ endTime: val })} />
        </div>

        <div className="px-3 border-r border-slate-100 flex flex-col flex-shrink-0">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1 text-center">Service Days</span>
          <div className="flex space-x-1">
            {dayNames.map((name, idx) => {
              const isSelected = selectedDays.includes(name);
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => toggleDay(name)}
                  className={`w-5 h-5 rounded-md text-[8px] font-black transition-all border ${
                    isSelected ? 'bg-blue-600 border-blue-600 text-white' : 'bg-slate-50 border-slate-100 text-slate-400'
                  }`}
                >
                  {days[idx]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-3 flex-shrink-0">
          <div className="flex items-center space-x-2 bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-full border border-emerald-100 shadow-sm">
             <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
             <span className="text-[9px] font-black uppercase tracking-widest">Active</span>
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-center space-x-3 text-slate-300">
         <div className="w-12 h-[1px] bg-slate-100" />
         <div className="flex items-center space-x-2">
            <Check size={14} className="text-emerald-500" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Bar validated</span>
         </div>
         <div className="w-12 h-[1px] bg-slate-100" />
      </div>
    </div>
  );
};

export default Step3Schedule;

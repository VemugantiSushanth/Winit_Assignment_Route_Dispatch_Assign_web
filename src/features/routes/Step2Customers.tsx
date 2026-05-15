import { useState, useEffect, useRef } from 'react';
import { Search, Plus, X, Store, MapPin, CheckCircle2, Upload, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const Step2Customers = ({ formData, setFormData }: any) => {
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewFilter, setViewFilter] = useState('Day'); // Day, Week, Month
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [selectedIds, setSelectedIds] = useState<string[]>(formData.selectedCustomerIds || []);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchCustomers = async () => {
      if (!formData.companyId) return;
      
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('customers')
          .select('*')
          .eq('company_id', formData.companyId);

        if (error) throw error;
        setCustomers(data || []);
        setCurrentPage(1);
      } catch (err) {
        console.error('Error fetching customers:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, [formData.companyId]);

  const toggleCustomer = (id: string) => {
    const newSelection = selectedIds.includes(id)
      ? selectedIds.filter(i => i !== id)
      : [...selectedIds, id];
    
    setSelectedIds(newSelection);
    setFormData({ selectedCustomerIds: newSelection });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      alert(`Bulk upload feature for ${file.name} is ready!`);
    }
  };

  const filteredCustomers = customers.filter(c => 
    (c.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.address || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredCustomers.slice(indexOfFirstItem, indexOfLastItem);

  const selectedCustomersList = customers.filter(c => selectedIds.includes(c.id));

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="flex bg-white border border-slate-200 p-1 rounded-xl shadow-sm">
          {['Day', 'Week', 'Month'].map((filter) => (
            <button
              key={filter}
              onClick={() => setViewFilter(filter)}
              className={`px-6 py-1.5 text-[10px] font-black uppercase rounded-lg transition-all ${
                viewFilter === filter 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="flex items-center">
          <input 
             type="file" 
             ref={fileInputRef} 
             onChange={handleFileUpload} 
             accept=".xlsx, .xls" 
             className="hidden" 
           />
           <button 
             onClick={() => fileInputRef.current?.click()}
             className="flex items-center space-x-2 px-6 py-2 rounded-xl bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-all text-xs"
           >
              <Upload size={16} />
              <span>Upload</span>
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[560px]">
        <div className="lg:col-span-7 flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
              <input
                type="text"
                placeholder="Search customers..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-xs outline-none focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all font-medium"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-2">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="w-6 h-6 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
              </div>
            ) : currentItems.length > 0 ? (
              currentItems.map((customer) => {
                const isSelected = selectedIds.includes(customer.id);
                return (
                  <button
                    key={customer.id}
                    onClick={() => toggleCustomer(customer.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between group ${
                      isSelected 
                        ? 'border-blue-600 bg-blue-50/50' 
                        : 'border-slate-50 hover:border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                        isSelected ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-400'
                      }`}>
                        <Store size={16} />
                      </div>
                      <div>
                        <h4 className={`text-xs font-bold ${isSelected ? 'text-blue-700' : 'text-slate-900'}`}>{customer.name}</h4>
                        <div className="flex items-center text-[10px] text-slate-400 font-medium">
                          <MapPin size={10} className="mr-1" />
                          {customer.address}
                        </div>
                      </div>
                    </div>
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                      isSelected ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-300'
                    }`}>
                      {isSelected ? <CheckCircle2 size={14} /> : <Plus size={14} />}
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 italic">
                <p className="text-xs">No results found</p>
              </div>
            )}
          </div>

          <div className="p-3 border-t border-slate-50 bg-slate-50/30 flex items-center justify-center space-x-4">
             <button 
               onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
               disabled={currentPage === 1}
               className="p-1 rounded-lg hover:bg-slate-100 disabled:opacity-30 text-slate-600"
             >
                <ChevronLeft size={20} />
             </button>
             <div className="flex items-center space-x-1">
                <span className="text-[10px] font-black text-blue-600">{Math.min(currentPage * itemsPerPage, filteredCustomers.length)}</span>
                <span className="text-[10px] font-bold text-slate-300">/</span>
                <span className="text-[10px] font-bold text-slate-400">{filteredCustomers.length}</span>
             </div>
             <button 
               onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
               disabled={currentPage === totalPages || totalPages === 0}
               className="p-1 rounded-lg hover:bg-slate-100 disabled:opacity-30 text-slate-600"
             >
                <ChevronRight size={20} />
             </button>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Selection Summary</h3>
            <span className="text-[10px] font-black text-blue-600">{selectedIds.length} SELECTED</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-2">
            {selectedCustomersList.length > 0 ? (
              selectedCustomersList.map((customer) => (
                <div key={customer.id} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100 group">
                  <div className="flex items-center space-x-2 truncate">
                     <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />
                     <span className="text-xs font-bold text-slate-700 truncate">{customer.name}</span>
                  </div>
                  <button 
                    onClick={() => toggleCustomer(customer.id)}
                    className="p-1 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-md transition-all"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 italic">
                <p className="text-xs">Ready for selection</p>
              </div>
            )}
          </div>

          {selectedIds.length > 0 && (
            <div className="p-3 bg-slate-50 border-t border-slate-100">
               <button 
                 onClick={() => { setSelectedIds([]); setFormData({ selectedCustomerIds: [] }); }}
                 className="w-full py-2 text-[10px] font-black uppercase text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
               >
                 Reset Selection
               </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Step2Customers;

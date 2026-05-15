import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ActivityIndicator, ScrollView, SafeAreaView, Modal } from 'react-native';
import { Search, Map as MapIcon, Home, ChevronLeft, LayoutDashboard, MoreVertical, CheckCircle2, XCircle, Clock, Timer, Store } from 'lucide-react-native';
import { supabase } from '../../src/lib/supabase';
import { useAuth } from '../../src/context/AuthContext';
import { useRouter } from 'expo-router';

const TABS = ['PENDING', 'VISITED', 'MISSED', 'ZERO SALES', 'UNPLANNED'];

export default function RoutesScreen() {
  const { employee, signOut } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('PENDING');
  const [loading, setLoading] = useState(true);
  const [routes, setRoutes] = useState<any[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuVisible, setMenuVisible] = useState<string | null>(null);

  useEffect(() => {
    fetchAssignedRoutes();
  }, [employee]);

  const fetchAssignedRoutes = async () => {
    if (!employee) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('routes')
        .select(`
          *,
          companies (name),
          warehouses (name),
          vehicles (plate_number),
          roles (name)
        `)
        .eq('primary_employee_id', employee.id);

      if (error) throw error;
      
      // FETCH CUSTOMER NAMES FOR ALL ROUTES
      const allCustomerIds = Array.from(new Set((data || []).flatMap(r => r.selected_customer_ids || [])));
      let customerMap: Record<string, string> = {};
      
      if (allCustomerIds.length > 0) {
        const { data: customerData } = await supabase
          .from('customers')
          .select('id, name')
          .in('id', allCustomerIds);
        
        customerData?.forEach(c => {
          customerMap[c.id] = c.name;
        });
      }

      const transformedData = (data || []).map(item => ({
        ...item,
        company_name: item.companies?.name || 'N/A',
        warehouse_name: item.warehouses?.name || 'N/A',
        vehicle_name: item.vehicles?.plate_number || 'N/A',
        role_name: item.roles?.name || 'N/A',
        execution_status: 'Planned',
        time_slot: item.start_time && item.end_time ? `${item.start_time} - ${item.end_time}` : 'Not Set',
        customer_names: (item.selected_customer_ids || []).map((id: string) => customerMap[id] || 'Unknown Store')
      }));

      setRoutes(transformedData);
    } catch (error) {
      console.error('Error fetching routes:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = (id: string, newStatus: string) => {
    setRoutes(prev => prev.map(r => r.id === id ? { ...r, execution_status: newStatus } : r));
    setMenuVisible(null);
  };

  const filteredRoutes = routes.filter(r => {
    const matchesSearch = (r.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (r.code || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeTab === 'PENDING') return matchesSearch && r.execution_status === 'Planned';
    if (activeTab === 'VISITED') return matchesSearch && r.execution_status === 'Visited';
    if (activeTab === 'MISSED') return matchesSearch && r.execution_status === 'Missed';
    
    return matchesSearch;
  });

  const renderRouteCard = ({ item }: { item: any }) => {
    const isExpanded = expandedId === item.id;

    return (
      <View style={styles.cardContainer}>
        <TouchableOpacity 
          style={styles.card} 
          onPress={() => setExpandedId(isExpanded ? null : item.id)}
          activeOpacity={0.9}
        >
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleContainer}>
              <Text style={styles.routeName}>{item.name || 'Unnamed Route'}</Text>
              <View style={styles.timeSlotWrapper}>
                <Timer size={12} color="#94a3b8" />
                <Text style={styles.timeSlotText}>{item.time_slot}</Text>
              </View>
            </View>
            <View style={styles.headerRight}>
              <View style={[
                styles.statusBadge, 
                { backgroundColor: item.execution_status === 'Visited' ? '#166534' : item.execution_status === 'Missed' ? '#991b1b' : '#1d4ed8' }
              ]}>
                <Text style={styles.statusText}>{item.execution_status || 'Planned'}</Text>
              </View>
              <TouchableOpacity 
                onPress={() => setMenuVisible(item.id)}
                style={styles.menuTrigger}
              >
                <MoreVertical size={20} color="#64748b" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.cardQuickInfo}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>code</Text>
              <Text style={styles.infoSeparator}>:</Text>
              <Text style={styles.infoValuePrimary}>{item.code || 'N/A'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>time slot</Text>
              <Text style={styles.infoSeparator}>:</Text>
              <Text style={styles.infoValuePrimary}>{item.time_slot}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>status</Text>
              <Text style={styles.infoSeparator}>:</Text>
              <Text style={styles.infoValuePrimary}>{item.execution_status}</Text>
            </View>
          </View>

          {isExpanded && (
            <View style={styles.expandedContent}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>company</Text>
                <Text style={styles.infoSeparator}>:</Text>
                <Text style={styles.infoValue}>{item.company_name}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>warehouse</Text>
                <Text style={styles.infoSeparator}>:</Text>
                <Text style={styles.infoValue}>{item.warehouse_name}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>vehicle</Text>
                <Text style={styles.infoSeparator}>:</Text>
                <Text style={styles.infoValue}>{item.vehicle_name}</Text>
              </View>
              
              {/* CUSTOMERS LIST SECTION */}
              <View style={styles.customerListSection}>
                <View style={styles.customerHeader}>
                  <Store size={14} color="#0369a1" />
                  <Text style={styles.customerHeaderText}>Customers ({item.selected_customer_ids?.length || 0})</Text>
                </View>
                <View style={styles.customerGrid}>
                  {item.customer_names?.length > 0 ? (
                    item.customer_names.map((name: string, index: number) => (
                      <View key={index} style={styles.customerTag}>
                        <View style={styles.customerDot} />
                        <Text style={styles.customerNameText}>{name}</Text>
                      </View>
                    ))
                  ) : (
                    <Text style={styles.noCustomersText}>No customers assigned</Text>
                  )}
                </View>
              </View>
            </View>
          )}
          
          <View style={styles.bottomBorder} />
        </TouchableOpacity>

        {menuVisible === item.id && (
          <View style={styles.actionMenu}>
            <TouchableOpacity 
              style={styles.menuItem} 
              onPress={() => updateStatus(item.id, 'Visited')}
            >
              <CheckCircle2 size={16} color="#166534" />
              <Text style={[styles.menuItemText, { color: '#166534' }]}>Mark as Visited</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.menuItem} 
              onPress={() => updateStatus(item.id, 'Missed')}
            >
              <XCircle size={16} color="#991b1b" />
              <Text style={[styles.menuItemText, { color: '#991b1b' }]}>Mark as Missed</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.menuItem} 
              onPress={() => updateStatus(item.id, 'Planned')}
            >
              <Clock size={16} color="#1d4ed8" />
              <Text style={[styles.menuItemText, { color: '#1d4ed8' }]}>Reset to Planned</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.menuItem, { borderBottomWidth: 0 }]} 
              onPress={() => setMenuVisible(null)}
            >
              <Text style={[styles.menuItemText, { color: '#64748b', fontWeight: '400' }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsContent}>
          {TABS.map((tab) => (
            <TouchableOpacity 
              key={tab} 
              style={[styles.tab, activeTab === tab && styles.activeTab]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBarContainer}>
        <View style={styles.searchWrapper}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search by Name, Code or ID..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <Search size={20} color="#64748b" style={styles.searchIcon} />
        </View>
        <TouchableOpacity style={styles.mapButton}>
          <MapIcon size={20} color="#64748b" />
          <Text style={styles.mapButtonText}>Map View</Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      <View style={{ flex: 1 }}>
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#2563eb" />
          </View>
        ) : (
          <FlatList
            data={filteredRoutes}
            keyExtractor={(item) => item.id}
            renderItem={renderRouteCard}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No routes found in {activeTab}.</Text>
              </View>
            }
          />
        )}
      </View>

      {/* Footer Navigation */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.footerButton} 
          onPress={() => signOut()}
        >
          <ChevronLeft size={28} color="#475569" />
          <Text style={styles.footerButtonText}>Back</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.footerButton} onPress={() => setActiveTab('PENDING')}>
          <Home size={28} color="#475569" />
          <Text style={styles.footerButtonText}>Home</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  tabsContainer: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  tabsContent: {
    paddingHorizontal: 8,
  },
  tab: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#1d4ed8',
  },
  tabText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94a3b8',
    letterSpacing: 0.5,
  },
  activeTabText: {
    color: '#1d4ed8',
  },
  searchBarContainer: {
    flexDirection: 'row',
    padding: 10,
    gap: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  searchWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 10,
  },
  searchInput: {
    flex: 1,
    height: 38,
    fontSize: 13,
    color: '#1e293b',
  },
  searchIcon: {
    marginLeft: 4,
  },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    borderLeftWidth: 1,
    borderLeftColor: '#f1f5f9',
  },
  mapButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  listContent: {
    padding: 12,
    gap: 12,
  },
  cardContainer: {
    marginBottom: 4,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 1,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  cardTitleContainer: {
    flex: 1,
  },
  routeName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#334155',
  },
  timeSlotWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  timeSlotText: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '600',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#fff',
    textTransform: 'uppercase',
  },
  menuTrigger: {
    padding: 4,
  },
  cardQuickInfo: {
    marginTop: 6,
    gap: 3,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoLabel: {
    width: 100,
    fontSize: 12,
    color: '#64748b',
    fontWeight: '700',
    textTransform: 'lowercase',
  },
  infoSeparator: {
    width: 15,
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
  },
  infoValue: {
    flex: 1,
    fontSize: 12,
    color: '#1e293b',
    fontWeight: '500',
  },
  infoValuePrimary: {
    flex: 1,
    fontSize: 12,
    color: '#0369a1',
    fontWeight: '700',
  },
  expandedContent: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    gap: 3,
  },
  customerListSection: {
    marginTop: 15,
    padding: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  customerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  customerHeaderText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0369a1',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  customerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  customerTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 6,
  },
  customerDot: {
    width: 6,
    height: 6,
    backgroundColor: '#0ea5e9',
    borderRadius: 3,
  },
  customerNameText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  noCustomersText: {
    fontSize: 12,
    color: '#94a3b8',
    fontStyle: 'italic',
    textAlign: 'center',
    width: '100%',
  },
  bottomBorder: {
    position: 'absolute',
    bottom: 0,
    left: 12,
    right: 12,
    height: 3,
    backgroundColor: '#f59e0b',
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  actionMenu: {
    position: 'absolute',
    top: 40,
    right: 10,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    zIndex: 100,
    width: 180,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  menuItemText: {
    fontSize: 13,
    fontWeight: '600',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#94a3b8',
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    height: 70,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingHorizontal: 40,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerButton: {
    alignItems: 'center',
  },
  footerButtonText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
    marginTop: 2,
  },
});

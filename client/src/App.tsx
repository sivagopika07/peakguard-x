import React, { useState, useEffect } from 'react';
import type { CustomerProfile, ConsumptionAnalysis, PeakDetectionResult, PeakRiskFactor } from './types';
import { api } from './services/api';
import { LandingPage } from './components/views/LandingPage';
import { DashboardView } from './components/views/DashboardView';
import { SmartMeterDataView } from './components/views/SmartMeterDataView';
import { PreprocessingView } from './components/views/PreprocessingView';
import { ConsumptionAnalysisView } from './components/views/ConsumptionAnalysisView';
import { FlexibilityFingerprintView } from './components/views/FlexibilityFingerprintView';
import { ForecastingView } from './components/views/ForecastingView';
import { PeakRiskView } from './components/views/PeakRiskView';
import { AvoidableLoadView } from './components/views/AvoidableLoadView';
import { SimulatorView } from './components/views/SimulatorView';
import { RecommendationView } from './components/views/RecommendationView';
import { FeedbackView } from './components/views/FeedbackView';
import { ActualResultsView } from './components/views/ActualResultsView';
import { HistoryView } from './components/views/HistoryView';
import { AdminResearchView } from './components/views/AdminResearchView';
import './index.css';

type ActiveView =
  | 'landing'
  | 'dashboard'
  | 'smart-meter'
  | 'preprocessing'
  | 'consumption'
  | 'flexibility'
  | 'forecasting'
  | 'peak-risk'
  | 'avoidable'
  | 'simulator'
  | 'recommendations'
  | 'feedback'
  | 'actual'
  | 'history'
  | 'admin';

export const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ActiveView>('landing');
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('CUST-1001');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Shared state for selected customer
  const [consumption, setConsumption] = useState<ConsumptionAnalysis | null>(null);
  const [peakRisk, setPeakRisk] = useState<PeakDetectionResult | null>(null);
  const [riskCauses, setRiskCauses] = useState<PeakRiskFactor[]>([]);

  // Fetch all customers on initial load
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const custs = await api.getCustomers();
        setCustomers(custs);
        if (custs.length > 0 && !selectedCustomerId) {
          setSelectedCustomerId(custs[0].customer_id);
        }
      } catch (err) {
        console.error('Error fetching customers:', err);
      }
    };
    fetchCustomers();
  }, []);

  // Fetch shared customer data when selectedCustomerId changes
  const loadCustomerData = async (cId: string) => {
    try {
      const [cons, risk, causes] = await Promise.all([
        api.getConsumptionAnalysis(cId),
        api.getPeakRisk(cId),
        api.getRiskCauses(cId)
      ]);
      setConsumption(cons);
      setPeakRisk(risk);
      setRiskCauses(causes);
    } catch (err) {
      console.error('Error loading customer data:', err);
    }
  };

  useEffect(() => {
    if (selectedCustomerId) {
      loadCustomerData(selectedCustomerId);
    }
  }, [selectedCustomerId]);

  const selectedCustomer = customers.find((c) => c.customer_id === selectedCustomerId) || {
    customer_id: 'CUST-1001',
    customer_name: 'Rajesh Sharma (EV Owner)',
    address: '42 Sector 15, Green Park',
    connection_type: 'Residential 3-Phase',
    sanctioned_load_kw: 6.0,
    tariff_plan: 'Time-of-Day (Peak: 18-22h)',
    base_comfort_tolerance: 0.7,
    preferred_shift_window_start: '21:00',
    preferred_shift_window_end: '23:30'
  };

  const handleProfileUpdated = (updated: CustomerProfile) => {
    setCustomers((prev) =>
      prev.map((c) => (c.customer_id === updated.customer_id ? updated : c))
    );
  };

  const navGroups = [
    {
      title: 'Overview',
      items: [
        { id: 'landing' as ActiveView, label: 'Home & Architecture', icon: '🏠' },
        { id: 'dashboard' as ActiveView, label: 'Research Dashboard', icon: '⚡' }
      ]
    },
    {
      title: 'Data & Analytics',
      items: [
        { id: 'smart-meter' as ActiveView, label: 'Smart Meter Data', icon: '📡' },
        { id: 'preprocessing' as ActiveView, label: 'Data Preprocessing', icon: '🧹' },
        { id: 'consumption' as ActiveView, label: 'Diurnal & Time-of-Use', icon: '📊' },
        { id: 'flexibility' as ActiveView, label: 'Flexibility Radar', icon: '🕸️' },
        { id: 'forecasting' as ActiveView, label: '24h ML Forecasting', icon: '📈' },
        { id: 'peak-risk' as ActiveView, label: 'Peak Risk & Causes', icon: '🔥' },
        { id: 'avoidable' as ActiveView, label: 'Baseload vs Flexible', icon: '⚖️' }
      ]
    },
    {
      title: 'Optimization & Simulation',
      items: [
        { id: 'simulator' as ActiveView, label: 'What-If Simulator', icon: '🎛️' },
        { id: 'recommendations' as ActiveView, label: 'Safe Recommendation', icon: '🛡️' },
        { id: 'feedback' as ActiveView, label: 'Customer Feedback Loop', icon: '📝' }
      ]
    },
    {
      title: 'Verification & Audit',
      items: [
        { id: 'actual' as ActiveView, label: 'Post-Event Verification', icon: '🔍' },
        { id: 'history' as ActiveView, label: 'Historical Audit Log', icon: '📜' },
        { id: 'admin' as ActiveView, label: 'Admin & Fleet Benchmarks', icon: '🔬' }
      ]
    }
  ];

  const getViewTitle = () => {
    switch (activeView) {
      case 'landing': return 'System Overview & Research Architecture';
      case 'dashboard': return 'Peak Demand Analytics Dashboard';
      case 'smart-meter': return 'Smart Meter Data Center & CSV Upload';
      case 'preprocessing': return 'Data Preprocessing & QA Pipeline';
      case 'consumption': return 'Diurnal Consumption & Time-of-Use Analysis';
      case 'flexibility': return 'Household Flexibility Fingerprint';
      case 'forecasting': return '24-Hour Ahead Consumption Forecasting';
      case 'peak-risk': return 'Peak Risk Detection & Factor Attribution';
      case 'avoidable': return 'Inelastic Base vs Flexible Shiftable Load';
      case 'simulator': return 'Counterfactual Simulator & Rebound Peak Guard';
      case 'recommendations': return 'PeakGuard-X Safe Intervention Delivery';
      case 'feedback': return 'Customer Feedback & Adaptive Profile Update';
      case 'actual': return 'Actual vs Predicted Smart Meter Verification';
      case 'history': return 'Intervention History & Rebound Audit';
      case 'admin': return 'Fleet Analytics & Academic ML Benchmarks';
      default: return 'PeakGuard-X Energy Analytics';
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className={`sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand-logo">
            <span style={{ color: '#38bdf8' }}>⚡</span> PeakGuard-X
            <span className="brand-badge">RESEARCH</span>
          </div>
          <div className="brand-tagline">
            Intelligent Peak Management Engine
          </div>
        </div>

        <nav className="sidebar-nav">
          {navGroups.map((group, gIdx) => (
            <div key={gIdx} style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginBottom: '8px' }}>
              <div className="nav-section-title">{group.title}</div>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  className={`nav-item ${activeView === item.id ? 'active' : ''}`}
                  onClick={() => {
                    setActiveView(item.id);
                    setMobileMenuOpen(false);
                  }}
                  style={{ width: '100%', background: 'transparent', textAlign: 'left' }}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>

        {/* Customer Switcher Footer */}
        <div className="sidebar-footer">
          <div className="customer-switcher">
            <label>Current Household Archetype:</label>
            <select
              className="customer-select"
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
            >
              {customers.map((c) => (
                <option key={c.customer_id} value={c.customer_id}>
                  {c.customer_name}
                </option>
              ))}
            </select>
            <div style={{ fontSize: '0.68rem', color: '#64748b', marginTop: '2px' }}>
              Feeder Cap: {selectedCustomer.sanctioned_load_kw} kW | {selectedCustomer.connection_type}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="main-wrapper">
        {/* Sticky Top Bar */}
        <header className="top-bar">
          <div className="top-bar-left">
            <button
              className="btn btn-secondary"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{ display: 'none', padding: '6px 10px', fontSize: '0.9rem' }}
              id="mobile-nav-toggle"
            >
              ☰
            </button>
            <h1 className="page-title">{getViewTitle()}</h1>
            <span className="academic-badge">
              <span>●</span> Academic Research Baseline
            </span>
          </div>

          <div className="top-bar-right">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: 'rgba(255, 255, 255, 0.04)',
                padding: '4px 12px',
                borderRadius: '8px',
                border: '1px solid rgba(148, 163, 184, 0.15)',
                fontSize: '0.78rem'
              }}
            >
              <span style={{ color: '#38bdf8' }}>👤</span>
              <span style={{ fontWeight: 600, color: '#f8fafc' }}>{selectedCustomer.customer_id}</span>
              <span style={{ color: '#64748b' }}>|</span>
              <span style={{ color: '#94a3b8' }}>{selectedCustomer.sanctioned_load_kw} kW Feeder</span>
            </div>

            <button
              className="btn btn-primary"
              style={{ padding: '6px 14px', fontSize: '0.8rem' }}
              onClick={() => setActiveView('simulator')}
            >
              🎛️ Simulator
            </button>
          </div>
        </header>

        {/* View Content Area */}
        <main className="content-body">
          {activeView === 'landing' && (
            <LandingPage
              customers={customers}
              selectedCustomerId={selectedCustomerId}
              onSelectCustomer={(id) => setSelectedCustomerId(id)}
              onEnterDashboard={(viewId) => setActiveView((viewId as ActiveView) || 'dashboard')}
            />
          )}

          {activeView === 'dashboard' && (
            <DashboardView
              customer={selectedCustomer}
              consumption={consumption}
              peakRisk={peakRisk}
              riskCauses={riskCauses}
              onNavigate={(viewId) => setActiveView(viewId as ActiveView)}
            />
          )}

          {activeView === 'smart-meter' && (
            <SmartMeterDataView customerId={selectedCustomerId} />
          )}

          {activeView === 'preprocessing' && (
            <PreprocessingView customerId={selectedCustomerId} />
          )}

          {activeView === 'consumption' && (
            <ConsumptionAnalysisView analysis={consumption} />
          )}

          {activeView === 'flexibility' && (
            <FlexibilityFingerprintView customerId={selectedCustomerId} />
          )}

          {activeView === 'forecasting' && (
            <ForecastingView customerId={selectedCustomerId} />
          )}

          {activeView === 'peak-risk' && (
            <PeakRiskView customerId={selectedCustomerId} />
          )}

          {activeView === 'avoidable' && (
            <AvoidableLoadView customer={selectedCustomer} />
          )}

          {activeView === 'simulator' && (
            <SimulatorView customerId={selectedCustomerId} />
          )}

          {activeView === 'recommendations' && (
            <RecommendationView
              customerId={selectedCustomerId}
              onNavigate={(viewId) => setActiveView(viewId as ActiveView)}
            />
          )}

          {activeView === 'feedback' && (
            <FeedbackView
              customer={selectedCustomer}
              onProfileUpdated={handleProfileUpdated}
            />
          )}

          {activeView === 'actual' && (
            <ActualResultsView customerId={selectedCustomerId} />
          )}

          {activeView === 'history' && (
            <HistoryView customerId={selectedCustomerId} />
          )}

          {activeView === 'admin' && (
            <AdminResearchView />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;

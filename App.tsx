import React, { useState, useMemo } from 'react';
import { Cable, ConduitType, Circuit } from './types';
import { performCalculations, suggestCommercialSize } from './utils/electrical';
import { TRAY_SIZES, CONDUIT_SIZES } from './constants';
import CableManager from './components/CableManager';
import Results from './components/Results';
import Visualization from './components/Visualization';
import CircuitTabs from './components/CircuitTabs';
import { Settings, Zap, ArrowDownUp } from 'lucide-react';

function App() {
  // --- Global State: List of Circuits ---
  const [circuits, setCircuits] = useState<Circuit[]>([
    {
      id: 'default',
      name: 'Circuito Principal',
      cables: [],
      conduitType: 'eletrocalha',
      reserve: 20,
      manualSizeId: ''
    }
  ]);
  
  const [activeCircuitId, setActiveCircuitId] = useState<string>('default');

  // --- Helpers for Active Circuit ---
  
  const activeCircuit = useMemo(() => 
    circuits.find(c => c.id === activeCircuitId) || circuits[0], 
  [circuits, activeCircuitId]);

  const updateActiveCircuit = (updates: Partial<Circuit>) => {
    setCircuits(prev => prev.map(c => 
      c.id === activeCircuit.id ? { ...c, ...updates } : c
    ));
  };

  // --- Circuit Management Handlers ---

  const handleAddCircuit = () => {
    const newId = Math.random().toString(36).substr(2, 9);
    const newCircuit: Circuit = {
      id: newId,
      name: `Novo Circuito ${circuits.length + 1}`,
      cables: [],
      conduitType: 'eletrocalha',
      reserve: 20,
      manualSizeId: ''
    };
    setCircuits([...circuits, newCircuit]);
    setActiveCircuitId(newId);
  };

  const handleRemoveCircuit = (id: string) => {
    if (circuits.length <= 1) return;
    const newList = circuits.filter(c => c.id !== id);
    setCircuits(newList);
    if (activeCircuitId === id) {
      setActiveCircuitId(newList[0].id);
    }
  };

  const handleRenameCircuit = (id: string, newName: string) => {
    setCircuits(prev => prev.map(c => 
      c.id === id ? { ...c, name: newName } : c
    ));
  };

  // --- Cable Management Handlers (Scoped to Active Circuit) ---

  const handleAddCable = (cable: Cable) => {
    updateActiveCircuit({ cables: [...activeCircuit.cables, cable] });
  };

  const handleRemoveCable = (cableId: string) => {
    updateActiveCircuit({ 
      cables: activeCircuit.cables.filter(c => c.id !== cableId) 
    });
  };

  // --- Settings Handlers (Scoped to Active Circuit) ---
  
  const setConduitType = (type: ConduitType) => {
    updateActiveCircuit({ conduitType: type, manualSizeId: '' }); // Reset manual size on type change
  };

  const setReserve = (reserve: number) => {
    updateActiveCircuit({ reserve });
  };

  const setManualSizeId = (sizeId: string) => {
    updateActiveCircuit({ manualSizeId: sizeId });
  };

  // --- Calculations (Scoped to Active Circuit) ---

  const calculationResult = useMemo(() => {
    return performCalculations(activeCircuit.cables, activeCircuit.reserve);
  }, [activeCircuit.cables, activeCircuit.reserve]);

  const idealSize = useMemo(() => {
    return suggestCommercialSize(calculationResult.minRequiredArea, activeCircuit.conduitType);
  }, [calculationResult.minRequiredArea, activeCircuit.conduitType]);

  const availableSizes = activeCircuit.conduitType === 'eletrocalha' ? TRAY_SIZES : CONDUIT_SIZES;

  const currentSize = useMemo(() => {
    if (activeCircuit.manualSizeId) {
      return availableSizes.find(s => s.id === activeCircuit.manualSizeId) || idealSize;
    }
    return idealSize;
  }, [activeCircuit.manualSizeId, idealSize, availableSizes]);


  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Header */}
      <header className="bg-slate-900 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="text-yellow-400 w-6 h-6" />
            <h1 className="text-xl font-bold tracking-tight">DimensioElétrica <span className="text-slate-400 font-light text-sm ml-2">NBR 5410</span></h1>
          </div>
          <div className="text-xs text-slate-400 hidden sm:block">
            v2.0 | Multi-Circuitos
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Circuit Tabs Navigation */}
        <CircuitTabs 
          circuits={circuits}
          activeCircuitId={activeCircuitId}
          onSelect={setActiveCircuitId}
          onAdd={handleAddCircuit}
          onRemove={handleRemoveCircuit}
          onRename={handleRenameCircuit}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Inputs */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Settings Card */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
                <Settings className="w-5 h-5 text-slate-500" />
                Configuração: <span className="text-blue-600">{activeCircuit.name}</span>
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">Tipo de Conduto</label>
                  <div className="flex bg-slate-100 p-1 rounded-lg">
                    <button
                      onClick={() => setConduitType('eletrocalha')}
                      className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                        activeCircuit.conduitType === 'eletrocalha' 
                          ? 'bg-white text-blue-600 shadow-sm' 
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      Eletrocalha
                    </button>
                    <button
                      onClick={() => setConduitType('eletroduto')}
                      className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                        activeCircuit.conduitType === 'eletroduto' 
                          ? 'bg-white text-blue-600 shadow-sm' 
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      Eletroduto
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">
                    Reserva de Espaço (%)
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="0"
                      max="50"
                      step="5"
                      value={activeCircuit.reserve}
                      onChange={(e) => setReserve(Number(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                    <span className="text-sm font-mono font-bold text-slate-700 w-12 text-right">{activeCircuit.reserve}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Cable Manager */}
            <CableManager 
              cables={activeCircuit.cables} 
              onAddCable={handleAddCable} 
              onRemoveCable={handleRemoveCable} 
            />
            
            {/* Results (Mobile/Small screens: Shows here) */}
            <div className="lg:hidden">
              <Results 
                result={calculationResult} 
                idealSize={idealSize}
                selectedSize={currentSize}
                typeLabel={activeCircuit.conduitType === 'eletrocalha' ? 'Eletrocalha' : 'Eletroduto'}
              />
            </div>
          </div>

          {/* Right Column: Visualization & Results */}
          <div className="lg:col-span-7 space-y-6">
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
               <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-4">
                 <h2 className="text-lg font-bold text-slate-800">Simulação: {activeCircuit.name}</h2>
                 
                 {/* Size Override Selector */}
                 <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                    <ArrowDownUp className="w-4 h-4 text-slate-400" />
                    <select
                      value={activeCircuit.manualSizeId || ''}
                      onChange={(e) => setManualSizeId(e.target.value)}
                      className="bg-transparent text-sm font-medium text-slate-700 outline-none cursor-pointer min-w-[140px]"
                    >
                      <option value="" disabled>Selecione um tamanho...</option>
                      {availableSizes.map((size) => (
                        <option key={size.id} value={size.id}>
                          {size.label} {size.refCode ? `(${size.refCode})` : ''}
                          {idealSize?.id === size.id ? ' (Recomendado)' : ''}
                        </option>
                      ))}
                    </select>
                 </div>
               </div>

               <Visualization 
                  cables={activeCircuit.cables} 
                  containerSize={currentSize} 
                  type={activeCircuit.conduitType} 
               />
               
               <div className="mt-3 flex items-center justify-center gap-4 text-xs text-slate-500">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-slate-300"></div>
                    <span>Espaço Livre</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                    <span>Cabos</span>
                  </div>
                  <span>* Simulação física com gravidade</span>
               </div>
            </div>

            {/* Results (Desktop: Shows here) */}
            <div className="hidden lg:block">
              <Results 
                result={calculationResult} 
                idealSize={idealSize}
                selectedSize={currentSize} 
                typeLabel={activeCircuit.conduitType === 'eletrocalha' ? 'Eletrocalha' : 'Eletroduto'}
              />
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
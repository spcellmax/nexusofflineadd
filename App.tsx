import React, { useState, useMemo, useEffect } from 'react';
import { 
  Layout, 
  GitPullRequest, 
  ShieldCheck, 
  BrainCircuit, 
  CheckCircle2, 
  Filter,
  Trash2,
  Settings,
  BellRing,
  Layers,
  Bug,
  Activity,
  LogOut,
  X,
  Book,
  Hexagon,
  KanbanSquare,
  Briefcase
} from 'lucide-react';
import { 
  Team, 
  Iteration, 
  ImpactItem, 
  ImpactType, 
  ImpactSeverity, 
  ApprovalStatus,
  Member,
  BusinessComponent,
  JiraBug,
  Notification,
  Document,
  Release,
  Epic,
  Sprint,
  Ticket,
  SubTask,
  ProductProposal,
  BusinessCall
} from './types';
import { ALL_TEAMS, getRequiredApprovers } from './constants';
import Dashboard from './components/Dashboard';
import AdminPanel from './components/AdminPanel';
import ComponentsRegistry from './components/ComponentsRegistry';
import BugTracker from './components/BugTracker';
import TraceabilityDashboard from './components/TraceabilityDashboard';
import ImpactMapping from './components/ImpactMapping';
import DocRepository from './components/DocRepository';
import WorkManagement from './components/WorkManagement'; 
import BusinessCalls from './components/BusinessCalls'; // New Import
import { analyzeFeatureImpacts } from './services/geminiService';
import { storageService } from './services/storage';

const generateId = () => Math.random().toString(36).substr(2, 9);

const NavButton = ({ active, onClick, icon, label, badge }: any) => (
    <button 
        onClick={onClick} 
        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group text-sm font-medium mb-1 ${
            active 
            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' 
            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
        }`}
    >
        <div className="flex items-center gap-3">
            {icon}
            <span className="group-hover:translate-x-0.5 transition-transform">{label}</span>
        </div>
        {badge > 0 && (
            <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full min-w-[1.5rem] text-center shadow-sm">
                {badge}
            </span>
        )}
    </button>
);

const SectionLabel = ({ children }: {children?: React.ReactNode}) => (
    <div className="px-4 mt-8 mb-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest opacity-80">
        {children}
    </div>
);

export default function App() {
  // --- Persistent State ---
  const [iterations, setIterations] = useState<Iteration[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [components, setComponents] = useState<BusinessComponent[]>([]);
  const [bugs, setBugs] = useState<JiraBug[]>([]);
  const [docs, setDocs] = useState<Document[]>([]);
  const [releases, setReleases] = useState<Release[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  // Work Management State
  const [epics, setEpics] = useState<Epic[]>([]);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [subTasks, setSubTasks] = useState<SubTask[]>([]);

  // Business Calls
  const [businessCalls, setBusinessCalls] = useState<BusinessCall[]>([]);

  // --- Session State ---
  const [activeIterationId, setActiveIterationId] = useState<string>('');
  const [currentUserTeam, setCurrentUserTeam] = useState<Team>(Team.PRODUCT);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'impacts' | 'admin' | 'components' | 'bugs' | 'traceability' | 'docs' | 'work' | 'business'>('dashboard');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [toast, setToast] = useState<{msg: string, type: 'SUCCESS'|'ERROR'|'INFO'} | null>(null);

  // --- Initial Load ---
  useEffect(() => {
    // Safely load iterations and ensure new fields exist
    const rawIterations = storageService.getIterations();
    const safeIterations = rawIterations.map(i => ({
        ...i,
        proposals: i.proposals || [] 
    }));
    
    setIterations(safeIterations);
    setMembers(storageService.getMembers());
    setComponents(storageService.getComponents());
    setBugs(storageService.getBugs());
    setDocs(storageService.getDocs());
    setReleases(storageService.getReleases());
    setNotifications(storageService.getNotifications());
    
    // Work Management
    setEpics(storageService.getEpics());
    setSprints(storageService.getSprints());
    setTickets(storageService.getTickets());
    setSubTasks(storageService.getSubTasks());
    
    // Business Calls
    setBusinessCalls(storageService.getBusinessCalls());

    if (safeIterations.length > 0) {
      setActiveIterationId(safeIterations[0].id);
    }
  }, []);

  // --- Persistence Effects ---
  useEffect(() => storageService.saveIterations(iterations), [iterations]);
  useEffect(() => storageService.saveMembers(members), [members]);
  useEffect(() => storageService.saveComponents(components), [components]);
  useEffect(() => storageService.saveBugs(bugs), [bugs]);
  useEffect(() => storageService.saveDocs(docs), [docs]);
  useEffect(() => storageService.saveReleases(releases), [releases]);
  useEffect(() => storageService.saveNotifications(notifications), [notifications]);
  
  // Work Management Persistence
  useEffect(() => storageService.saveEpics(epics), [epics]);
  useEffect(() => storageService.saveSprints(sprints), [sprints]);
  useEffect(() => storageService.saveTickets(tickets), [tickets]);
  useEffect(() => storageService.saveSubTasks(subTasks), [subTasks]);
  
  // Business Calls
  useEffect(() => storageService.saveBusinessCalls(businessCalls), [businessCalls]);


  // --- Derived State ---
  const currentIteration = useMemo(() => 
    iterations.find(i => i.id === activeIterationId) || iterations[0], 
    [iterations, activeIterationId]
  );

  const pendingApprovalsCount = useMemo(() => {
      if(!currentIteration) return 0;
      return currentIteration.impacts.filter(i => 
          i.status === ApprovalStatus.PENDING && 
          i.requiredApprovals.includes(currentUserTeam) && 
          !i.approvals.includes(currentUserTeam)
      ).length;
  }, [currentIteration, currentUserTeam]);

  // Derived Proposals and Impacts for Validation across app
  const allProposals = useMemo(() => iterations.flatMap(i => i.proposals || []), [iterations]);
  const allImpacts = useMemo(() => iterations.flatMap(i => i.impacts || []), [iterations]);

  const userNotifications = notifications.filter(n => !n.targetTeam || n.targetTeam === currentUserTeam);
  const unreadCount = userNotifications.filter(n => !n.read).length;

  // --- Toast Logic ---
  const showToast = (msg: string, type: 'SUCCESS'|'ERROR'|'INFO') => {
      setToast({msg, type});
      setTimeout(() => setToast(null), 3000);
  };

  // --- Actions ---

  const addNotification = (msg: string, type: 'INFO' | 'ACTION' | 'SUCCESS' | 'ALERT', target?: Team) => {
      const notif: Notification = {
          id: generateId(),
          message: msg,
          type,
          targetTeam: target,
          read: false,
          createdAt: Date.now()
      };
      setNotifications(prev => [notif, ...prev]);
  };

  const handleAnalyzeAI = async () => {
    setIsAnalyzing(true);
    try {
      const suggestions = await analyzeFeatureImpacts(currentIteration.description);
      const newImpacts: ImpactItem[] = suggestions.map(s => ({
        id: generateId(),
        title: s.description.substring(0, 40) + '...',
        description: s.description,
        type: s.type,
        severity: s.severity,
        raisedBy: Team.ADMIN, 
        status: ApprovalStatus.PENDING,
        approvals: [],
        requiredApprovals: getRequiredApprovers(s.type, s.description),
        affectedComponentIds: [],
        createdAt: Date.now(),
      }));

      setIterations(prev => prev.map(iter => 
        iter.id === activeIterationId 
          ? { ...iter, impacts: [...iter.impacts, ...newImpacts] }
          : iter
      ));
      addNotification(`AI identified ${newImpacts.length} potential impacts`, 'INFO');
      showToast('AI Analysis Completed', 'SUCCESS');
    } catch (e) {
      console.error(e);
      showToast('AI Analysis Failed', 'ERROR');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAddImpact = (partial: Partial<ImpactItem>) => {
    const newImpact: ImpactItem = {
      id: generateId(),
      title: partial.title!,
      description: partial.description!,
      type: partial.type!,
      severity: partial.severity!,
      raisedBy: currentUserTeam,
      status: ApprovalStatus.PENDING,
      approvals: [],
      requiredApprovals: getRequiredApprovers(partial.type!, partial.description!),
      affectedComponentIds: partial.affectedComponentIds || [],
      createdAt: Date.now(),
    };

    setIterations(prev => prev.map(iter => 
      iter.id === activeIterationId 
        ? { ...iter, impacts: [...iter.impacts, newImpact] }
        : iter
    ));
    
    newImpact.requiredApprovals.forEach(team => {
        if (team !== currentUserTeam) {
            addNotification(`New impact requires approval: ${newImpact.title}`, 'ACTION', team);
        }
    });
    showToast('Impact Logged Successfully', 'SUCCESS');
  };

  // --- New Product Proposal Handlers ---
  const handleAddProposal = (prop: ProductProposal) => {
      setIterations(prev => prev.map(iter => 
          iter.id === activeIterationId
          ? { ...iter, proposals: [...(iter.proposals || []), prop] }
          : iter
      ));
      showToast('Product Proposal Created', 'SUCCESS');
  };

  const handleUpdateProposal = (prop: ProductProposal) => {
      setIterations(prev => prev.map(iter => 
          iter.id === activeIterationId
          ? { ...iter, proposals: (iter.proposals || []).map(p => p.id === prop.id ? prop : p) }
          : iter
      ));
  };

  const handleToggleApproval = (impactId: string, reject: boolean) => {
    setIterations(prev => prev.map(iter => {
      if (iter.id !== activeIterationId) return iter;
      const updatedImpacts = iter.impacts.map(impact => {
        if (impact.id !== impactId) return impact;

        if (reject) {
            addNotification(`Impact rejected by ${currentUserTeam}: ${impact.title}`, 'ALERT', impact.raisedBy);
            showToast('Impact Rejected', 'INFO');
            return { ...impact, status: ApprovalStatus.REJECTED };
        }

        const newApprovals = [...impact.approvals, currentUserTeam];
        const allRequiredMet = impact.requiredApprovals.every(req => newApprovals.includes(req));
        
        if (allRequiredMet) {
             addNotification(`Impact approved by all: ${impact.title}`, 'SUCCESS', impact.raisedBy);
             showToast('Impact Approved', 'SUCCESS');
        } else {
             showToast('Approval Recorded', 'SUCCESS');
        }

        return {
          ...impact,
          approvals: newApprovals,
          status: allRequiredMet ? ApprovalStatus.APPROVED : ApprovalStatus.PENDING
        };
      });
      return { ...iter, impacts: updatedImpacts };
    }));
  };
  
  // --- Business Call Handlers ---
  const handleAddBusinessCall = (call: BusinessCall) => {
      setBusinessCalls(prev => [...prev, call]);
      showToast('Business Call Logged', 'SUCCESS');
  };

  const handleUpdateBusinessCall = (call: BusinessCall) => {
      setBusinessCalls(prev => prev.map(b => b.id === call.id ? call : b));
  };


  const markRead = () => {
      setNotifications(prev => prev.map(n => ({...n, read: true})));
      setIsNotificationOpen(!isNotificationOpen);
  }

  const handleUpdateDoc = (updatedDoc: Document) => {
      setDocs(prev => prev.map(d => d.id === updatedDoc.id ? updatedDoc : d));
      showToast('Document Updated', 'SUCCESS');
  };

  const handleAddDoc = (newDoc: Document) => {
      setDocs(prev => [...prev, newDoc]);
      showToast('Document Created', 'SUCCESS');
  };

  const handleAddRelease = (newRelease: Release) => {
      setReleases(prev => [...prev, newRelease]);
      showToast('Release Plan Created', 'SUCCESS');
  };

  // --- Work Management Handlers ---
  const handleAddTicket = (ticket: Ticket) => {
      setTickets(prev => [...prev, ticket]);
      showToast('Ticket Created', 'SUCCESS');
  };
  const handleUpdateTicket = (ticket: Ticket) => {
      setTickets(prev => prev.map(t => t.id === ticket.id ? ticket : t));
  };
  const handleUpdateEpic = (epic: Epic) => setEpics(prev => prev.map(e => e.id === epic.id ? epic : e));
  const handleAddEpic = (epic: Epic) => setEpics(prev => [...prev, epic]);
  const handleUpdateSprint = (sprint: Sprint) => setSprints(prev => prev.map(s => s.id === sprint.id ? sprint : s));
  const handleAddSprint = (sprint: Sprint) => setSprints(prev => [...prev, sprint]);
  const handleUpdateSubTask = (task: SubTask) => setSubTasks(prev => prev.map(t => t.id === task.id ? task : t));
  const handleAddSubTask = (task: SubTask) => setSubTasks(prev => [...prev, task]);


  // --- Render Helpers ---
  const renderContent = () => {
    if (!currentIteration && activeTab !== 'admin' && activeTab !== 'docs' && activeTab !== 'work' && activeTab !== 'business') return <div className="p-8">Loading...</div>;

    switch (activeTab) {
        case 'dashboard': return (
          <Dashboard 
            iteration={currentIteration} 
            components={components} 
            releases={releases}
            docs={docs}
            bugs={bugs}
            currentUserTeam={currentUserTeam}
            tickets={tickets}
            sprints={sprints}
          />
        );
        case 'work': return (
            <WorkManagement 
                epics={epics} sprints={sprints} tickets={tickets} subTasks={subTasks} members={members}
                components={components}
                // Pass derived data for validation
                proposals={allProposals}
                impacts={allImpacts}
                onUpdateEpic={handleUpdateEpic} onAddEpic={handleAddEpic}
                onUpdateSprint={handleUpdateSprint} onAddSprint={handleAddSprint}
                onUpdateTicket={handleUpdateTicket} onAddTicket={handleAddTicket}
                onUpdateSubTask={handleUpdateSubTask} onAddSubTask={handleAddSubTask}
                currentUserTeam={currentUserTeam}
            />
        );
        case 'admin': return (
            <AdminPanel 
                iterations={iterations} 
                members={members} 
                onAddIteration={(i) => {setIterations([...iterations, i]); setActiveIterationId(i.id)}} 
                onDeleteIteration={(id) => setIterations(prev => prev.filter(x => x.id !== id))}
                onAddMember={(m) => {setMembers([...members, m]); showToast('Member Added', 'SUCCESS');}}
                onRemoveMember={(id) => {setMembers(prev => prev.filter(x => x.id !== id)); showToast('Member Removed', 'INFO');}}
                activeIterationId={activeIterationId}
                onSelectIteration={setActiveIterationId}
            />
        );
        case 'components': return (
            <ComponentsRegistry 
                components={components} 
                onAddComponent={(c) => {setComponents([...components, c]); showToast('Component Registered', 'SUCCESS');}} 
                releases={releases}
                docs={docs}
                onAddRelease={handleAddRelease}
            />
        );
        case 'business': return (
            <BusinessCalls 
                components={components} 
                businessCalls={businessCalls}
                onAddCall={handleAddBusinessCall}
                onUpdateCall={handleUpdateBusinessCall}
            />
        );
        case 'bugs': return <BugTracker bugs={bugs} components={components} onAddBug={(b) => {setBugs([...bugs, b]); showToast('Bug Linked', 'SUCCESS');}} />;
        case 'traceability': return <TraceabilityDashboard iterations={iterations} components={components} bugs={bugs} />;
        case 'impacts': return (
            <ImpactMapping 
                iteration={currentIteration} 
                components={components}
                currentUserTeam={currentUserTeam}
                isAnalyzing={isAnalyzing}
                onAnalyze={handleAnalyzeAI}
                onAddImpact={handleAddImpact}
                onToggleApproval={handleToggleApproval}
                onAddProposal={handleAddProposal}
                onUpdateProposal={handleUpdateProposal}
            />
        );
        case 'docs': return (
            <DocRepository 
                docs={docs} 
                components={components} 
                onAddDoc={handleAddDoc} 
                onUpdateDoc={handleUpdateDoc} 
                currentUserTeam={currentUserTeam} 
            />
        );
        default: return null;
    }
  };

  const getPageTitle = () => {
      switch(activeTab) {
          case 'dashboard': return 'Workspace Overview';
          case 'work': return 'Plan & Execute';
          case 'impacts': return 'Impact Mapping';
          case 'components': return 'Architecture & Releases';
          case 'docs': return 'Knowledge Base';
          case 'admin': return 'Platform Settings';
          case 'business': return 'Business Decisions';
          default: return activeTab.charAt(0).toUpperCase() + activeTab.slice(1);
      }
  }

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 font-sans">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-[60] px-6 py-3 rounded-lg shadow-lg text-white font-bold animate-fade-in-up flex items-center gap-2 ${toast.type === 'SUCCESS' ? 'bg-emerald-600' : toast.type === 'ERROR' ? 'bg-red-600' : 'bg-slate-800'}`}>
            {toast.type === 'SUCCESS' && <CheckCircle2 size={20} />}
            {toast.msg}
        </div>
      )}

      {/* Sidebar */}
      <aside className="w-72 bg-slate-900 text-slate-300 flex-shrink-0 flex flex-col fixed h-full z-20 shadow-2xl">
        <div className="p-8 flex items-center gap-3">
             <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
                 <Hexagon size={24} />
             </div>
             <div>
                 <h1 className="font-bold text-xl text-white tracking-tight leading-none">Nexus</h1>
                 <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Workspace</span>
             </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar dark-scrollbar">
             <NavButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<Layout size={20} />} label="Overview" />
             <NavButton active={activeTab === 'work'} onClick={() => setActiveTab('work')} icon={<KanbanSquare size={20} />} label="Work Management" />
             
             <SectionLabel>Knowledge Base</SectionLabel>
             <NavButton active={activeTab === 'docs'} onClick={() => setActiveTab('docs')} icon={<Book size={20} />} label="Documentation" />
             <NavButton active={activeTab === 'components'} onClick={() => setActiveTab('components')} icon={<Layers size={20} />} label="Architecture" />
             <NavButton active={activeTab === 'business'} onClick={() => setActiveTab('business')} icon={<Briefcase size={20} />} label="Business Calls" />

             <SectionLabel>Operations</SectionLabel>
             <NavButton active={activeTab === 'impacts'} onClick={() => setActiveTab('impacts')} icon={<ShieldCheck size={20} />} label="Impact Mapping" badge={pendingApprovalsCount || undefined} />
             <NavButton active={activeTab === 'bugs'} onClick={() => setActiveTab('bugs')} icon={<Bug size={20} />} label="Issue Tracking" />
             <NavButton active={activeTab === 'traceability'} onClick={() => setActiveTab('traceability')} icon={<Activity size={20} />} label="Traceability" />

             {currentUserTeam === Team.ADMIN && (
                 <>
                    <SectionLabel>Administration</SectionLabel>
                    <NavButton active={activeTab === 'admin'} onClick={() => setActiveTab('admin')} icon={<Settings size={20} />} label="Settings & Teams" />
                 </>
             )}
        </nav>

        <div className="p-6 bg-slate-950/50 border-t border-slate-800">
             <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Simulating User</span>
                <button onClick={() => {storageService.reset(); showToast('Database Reset', 'INFO')}} className="text-slate-600 hover:text-red-400 transition-colors" title="Reset Database"><Trash2 size={14}/></button>
             </div>
             <div className="relative">
                <select 
                    value={currentUserTeam} 
                    onChange={(e) => {setCurrentUserTeam(e.target.value as Team); showToast(`Switched to ${e.target.value}`, 'INFO');}} 
                    className="w-full bg-slate-800 text-slate-200 rounded-lg p-2.5 pl-3 text-sm outline-none border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 appearance-none cursor-pointer"
                >
                    {ALL_TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                    <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
             </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-72 p-8 lg:p-12 min-w-0 bg-slate-50/50">
         <header className="flex justify-between items-center mb-10">
             <div>
                 <div className="flex items-center gap-3 mb-1">
                    <h2 className="text-3xl font-bold text-slate-900 tracking-tight">{getPageTitle()}</h2>
                 </div>
                 {/* Only show iteration subtitle if relevant to the view */}
                 {(activeTab === 'impacts' || activeTab === 'dashboard' || activeTab === 'traceability') ? (
                     <p className="text-slate-500 text-sm font-medium">Active Sprint: {currentIteration?.title || 'None'}</p>
                 ) : (
                     <p className="text-slate-500 text-sm font-medium">Central Repository</p>
                 )}
             </div>
             
             {/* Header Actions */}
             <div className="flex items-center gap-6">
                 {/* Notifications */}
                 <div className="relative">
                     <button onClick={markRead} className="p-2 text-slate-400 hover:text-indigo-600 transition-colors relative">
                         <BellRing size={24} />
                         {unreadCount > 0 && <span className="absolute top-1.5 right-1.5 w-3 h-3 bg-red-500 rounded-full border-2 border-white shadow-sm"></span>}
                     </button>
                     {isNotificationOpen && (
                         <div className="absolute right-0 top-12 w-96 bg-white rounded-xl shadow-2xl border border-slate-100 z-50 overflow-hidden animate-fade-in-up">
                             <div className="p-4 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                                 <span className="font-bold text-xs text-slate-500 uppercase tracking-wider">Notifications</span>
                                 <button onClick={() => setIsNotificationOpen(false)}><X size={14} className="text-slate-400" /></button>
                             </div>
                             <div className="max-h-[20rem] overflow-y-auto">
                                 {userNotifications.length === 0 ? <div className="p-8 text-center text-sm text-slate-400 italic">No new notifications</div> : 
                                    userNotifications.map(n => (
                                        <div key={n.id} className={`p-4 border-b border-slate-50 text-sm hover:bg-slate-50 transition-colors ${n.read ? 'bg-white' : 'bg-indigo-50/30'}`}>
                                            <p className="text-slate-800 leading-snug">{n.message}</p>
                                            <span className="text-[10px] text-slate-400 font-medium mt-1.5 block uppercase tracking-wide">{new Date(n.createdAt).toLocaleTimeString()}</span>
                                        </div>
                                    ))
                                 }
                             </div>
                         </div>
                     )}
                 </div>

                 {/* User Profile */}
                 <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
                     <div className="text-right hidden md:block">
                         <div className="text-sm font-bold text-slate-900">{members.find(m => m.team === currentUserTeam)?.name || 'Guest User'}</div>
                         <div className="text-xs text-slate-500">{currentUserTeam}</div>
                     </div>
                     <div className="h-10 w-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold border-2 border-white shadow-lg shadow-indigo-200">
                         {currentUserTeam.charAt(0)}
                     </div>
                 </div>
             </div>
         </header>

         {renderContent()}
      </main>
      
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-fade-in-up { animation: fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>
    </div>
  );
}
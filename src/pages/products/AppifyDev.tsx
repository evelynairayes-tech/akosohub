import { useState, useEffect } from 'react';
import { 
  Code, 
  Layout, 
  ListTodo, 
  MessageSquare, 
  Github, 
  ExternalLink, 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal,
  Clock,
  CheckCircle2,
  AlertCircle,
  User,
  Calendar,
  Paperclip,
  History,
  Users as UsersIcon,
  ChevronRight,
  ArrowUpRight,
  FileText
} from 'lucide-react';
import { collection, query, where, onSnapshot, orderBy, updateDoc, doc, addDoc, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { useAuth } from '../../AuthContext';
import { motion, AnimatePresence, Reorder } from 'motion/react';
import { DataTable } from '../../components/DataTable';
import { Project, ProjectTemplate, Task, UserProfile, TaskHistory } from '../../types';
import { logAuditAction } from '../../lib/auditLogger';
import { sendUnifiedNotification } from '../../services/unifiedNotificationService';

export default function AppifyDev() {
  const { activeTenant, profile } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [templates, setTemplates] = useState<ProjectTemplate[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [staff, setStaff] = useState<UserProfile[]>([]);
  const [activeTab, setActiveTab] = useState('board');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // Filtering states
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterStaff, setFilterStaff] = useState('all');
  const [filterClientId, setFilterClientId] = useState('');
  const [filterBudgetMin, setFilterBudgetMin] = useState('');
  const [filterBudgetMax, setFilterBudgetMax] = useState('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');

  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    type: 'web_dev',
    templateId: '',
    budget: 0,
    clientId: '',
    assignedStaff: [] as string[],
    startDate: new Date().toISOString().split('T')[0],
    endDate: ''
  });

  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [isCreateTemplateModalOpen, setIsCreateTemplateModalOpen] = useState(false);
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    description: '',
    tasks: [] as { title: string; description: string }[]
  });
  const [taskHistory, setTaskHistory] = useState<TaskHistory[]>([]);
  const [selectedTaskForHistory, setSelectedTaskForHistory] = useState<string | null>(null);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assignedTo: '',
    dueDate: '',
    dependencies: [] as string[]
  });

  useEffect(() => {
    if (!activeTenant?.id) return;
    const q = query(
      collection(db, 'projects'),
      where('tenantId', '==', activeTenant.id),
      orderBy('updatedAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setProjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project)));
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'projects');
    });
    return () => unsubscribe();
  }, [activeTenant]);

  useEffect(() => {
    if (!activeTenant?.id) return;
    const q = query(
      collection(db, 'project_templates'),
      where('tenantId', '==', activeTenant.id)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTemplates(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ProjectTemplate)));
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'project_templates');
    });
    return () => unsubscribe();
  }, [activeTenant]);

  useEffect(() => {
    if (!activeTenant?.id) return;
    const q = query(
      collection(db, 'users'),
      where('tenantId', '==', activeTenant.id)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setStaff(snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile)));
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'users');
    });
    return () => unsubscribe();
  }, [activeTenant]);

  useEffect(() => {
    if (!activeTenant?.id || !selectedProject?.id) {
      setTasks([]);
      return;
    }
    const q = query(
      collection(db, 'tasks'),
      where('projectId', '==', selectedProject.id),
      where('tenantId', '==', activeTenant.id)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTasks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task)));
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'tasks');
    });
    return () => unsubscribe();
  }, [activeTenant, selectedProject]);

  useEffect(() => {
    if (!activeTenant?.id || !selectedTaskForHistory) {
      setTaskHistory([]);
      return;
    }
    const q = query(
      collection(db, 'task_history'),
      where('taskId', '==', selectedTaskForHistory),
      where('tenantId', '==', activeTenant.id),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTaskHistory(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TaskHistory)));
    });
    return () => unsubscribe();
  }, [activeTenant, selectedTaskForHistory]);

  const filteredProjects = projects.filter(p => {
    const statusMatch = filterStatus === 'all' || p.status === filterStatus;
    const typeMatch = filterType === 'all' || p.type === filterType;
    const staffMatch = filterStaff === 'all' || p.assignedStaff?.includes(filterStaff);
    const clientMatch = !filterClientId || p.clientId?.toLowerCase().includes(filterClientId.toLowerCase());
    const budgetMinMatch = !filterBudgetMin || p.budget >= Number(filterBudgetMin);
    const budgetMaxMatch = !filterBudgetMax || p.budget <= Number(filterBudgetMax);
    const startDateMatch = !filterStartDate || p.startDate >= filterStartDate;
    const endDateMatch = !filterEndDate || (p.endDate && p.endDate <= filterEndDate);
    
    return statusMatch && typeMatch && staffMatch && clientMatch && budgetMinMatch && budgetMaxMatch && startDateMatch && endDateMatch;
  });

  const columns = [
    {
      header: 'Project Name',
      accessor: (item: Project) => (
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
            <Code size={16} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">{item.name || 'Unnamed Project'}</p>
            <p className="text-[10px] text-gray-500 capitalize">{item.type?.replace('_', ' ') || 'Other'}</p>
          </div>
        </div>
      )
    },
    {
      header: 'Status',
      accessor: (item: Project) => (
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
          item.status === 'completed' ? 'bg-green-100 text-green-600' :
          item.status === 'ongoing' ? 'bg-blue-100 text-blue-600' :
          'bg-yellow-100 text-yellow-600'
        }`}>
          {item.status}
        </span>
      )
    },
    {
      header: 'Staff',
      accessor: (item: Project) => (
        <div className="flex -space-x-2">
          {item.assignedStaff?.slice(0, 3).map((staff, i) => (
            <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center text-[8px] font-bold">
              {staff?.charAt(0) || '?'}
            </div>
          ))}
          {item.assignedStaff && item.assignedStaff.length > 3 && (
            <div className="w-6 h-6 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-[8px] font-bold text-gray-400">
              +{item.assignedStaff.length - 3}
            </div>
          )}
        </div>
      )
    },
    {
      header: 'Last Updated',
      accessor: (item: Project) => (
        <span className="text-xs text-gray-500">{new Date(item.updatedAt).toLocaleDateString()}</span>
      )
    }
  ];

  const boardColumns = [
    { id: 'pending', title: 'To Do', color: 'bg-gray-100' },
    { id: 'ongoing', title: 'In Progress', color: 'bg-blue-50' },
    { id: 'review', title: 'Review', color: 'bg-purple-50' },
    { id: 'completed', title: 'Done', color: 'bg-green-50' },
  ];

  const updateProjectStatus = async (projectId: string, newStatus: string) => {
    if (!activeTenant) return;
    try {
      await updateDoc(doc(db, 'projects', projectId), { 
        status: newStatus,
        updatedAt: new Date().toISOString()
      });
      
      // Log activity
      await logAuditAction('project_status_updated', { projectId, newStatus }, activeTenant.id);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `projects/${projectId}`);
    }
  };

  const handleCreateProject = async () => {
    if (!activeTenant || !profile) return;
    
    try {
      const batch = writeBatch(db);
      const projectRef = doc(collection(db, 'projects'));
      const projectId = projectRef.id;
      
      const projectData = {
        tenantId: activeTenant.id,
        name: newProject.name,
        description: newProject.description,
        type: newProject.type,
        status: 'pending',
        budget: newProject.budget,
        actualSpend: 0,
        clientId: newProject.clientId,
        assignedStaff: newProject.assignedStaff,
        startDate: newProject.startDate,
        endDate: newProject.endDate,
        templateId: newProject.templateId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      batch.set(projectRef, projectData);
      
      // If template selected, add tasks
      if (newProject.templateId) {
        const template = templates.find(t => t.id === newProject.templateId);
        if (template) {
          template.tasks.forEach(task => {
            const taskRef = doc(collection(db, 'tasks'));
            batch.set(taskRef, {
              projectId,
              tenantId: activeTenant.id,
              title: task.title,
              description: task.description,
              status: 'todo',
              assignedTo: profile.uid, // Default to creator
              createdAt: new Date().toISOString()
            });
          });
        }
      }
      
      await batch.commit();
      
      // Unified Notification
      await sendUnifiedNotification({
        userId: profile.uid,
        tenantId: activeTenant.id,
        title: 'Project Created',
        message: `Project "${newProject.name}" has been successfully initialized.`,
        type: 'success',
        auditAction: 'project_created',
        auditMetadata: { projectId, name: newProject.name }
      });
      
      setIsCreateModalOpen(false);
      setNewProject({ 
        name: '', 
        description: '', 
        type: 'web_dev', 
        templateId: '', 
        budget: 0,
        clientId: '',
        assignedStaff: [],
        startDate: new Date().toISOString().split('T')[0],
        endDate: ''
      });
      
      // Send email notification
      try {
        await fetch('/api/notifications/email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: profile.email,
            subject: `New Project Created: ${newProject.name}`,
            body: `A new project "${newProject.name}" has been created and assigned.`,
            type: 'project_update'
          })
        });
      } catch (e) {
        console.error("Failed to send email notification:", e);
      }

    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'projects/batch');
    }
  };

  const handleAddTask = async () => {
    if (!activeTenant || !selectedProject || !profile) return;
    try {
      const taskData = {
        projectId: selectedProject.id,
        tenantId: activeTenant.id,
        title: newTask.title,
        description: newTask.description,
        status: 'todo',
        assignedTo: newTask.assignedTo || profile.uid,
        dependencies: newTask.dependencies || [],
        dueDate: newTask.dueDate,
        createdAt: new Date().toISOString()
      };
      await addDoc(collection(db, 'tasks'), taskData);
      
      // Unified Notification
      await sendUnifiedNotification({
        userId: taskData.assignedTo,
        tenantId: activeTenant.id,
        title: 'New Task Assigned',
        message: `You have been assigned a new task: ${newTask.title}`,
        type: 'info',
        auditAction: 'task_created',
        auditMetadata: { projectId: selectedProject.id, title: newTask.title }
      });

      setIsAddTaskModalOpen(false);
      setNewTask({ title: '', description: '', assignedTo: '', dueDate: '', dependencies: [] });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'tasks');
    }
  };

  const updateTaskStatus = async (taskId: string, newStatus: string) => {
    if (!activeTenant) return;
    try {
      await updateDoc(doc(db, 'tasks', taskId), { status: newStatus });
      await logAuditAction('task_status_updated', { taskId, newStatus }, activeTenant.id);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tasks/${taskId}`);
    }
  };

  const updateTaskAssignment = async (taskId: string, newAssignee: string) => {
    if (!activeTenant || !profile) return;
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const oldAssignee = task.assignedTo;
    try {
      await updateDoc(doc(db, 'tasks', taskId), { assignedTo: newAssignee });

      // Log history
      await addDoc(collection(db, 'task_history'), {
        taskId,
        projectId: task.projectId,
        tenantId: activeTenant.id,
        type: 'assignment',
        fromValue: oldAssignee,
        toValue: newAssignee,
        changedBy: profile.uid,
        createdAt: new Date().toISOString()
      });

      await logAuditAction('task_assignment_updated', { taskId, oldAssignee, newAssignee }, activeTenant.id);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tasks/${taskId}`);
    }
  };

  const logExpense = async (projectId: string, amount: number, description: string) => {
    if (!activeTenant || !profile) return;
    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    const newSpend = (project.actualSpend || 0) + amount;
    try {
      await updateDoc(doc(db, 'projects', projectId), { 
        actualSpend: newSpend,
        updatedAt: new Date().toISOString()
      });

      await logAuditAction('project_expense_logged', { projectId, amount, description }, activeTenant.id);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `projects/${projectId}`);
    }
  };

  const handleCreateTemplate = async () => {
    if (!activeTenant) return;
    try {
      await addDoc(collection(db, 'project_templates'), {
        ...newTemplate,
        tenantId: activeTenant.id,
        createdAt: new Date().toISOString()
      });
      setIsCreateTemplateModalOpen(false);
      setNewTemplate({ name: '', description: '', tasks: [] });
      await logAuditAction('template_created', { name: newTemplate.name }, activeTenant.id);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'project_templates');
    }
  };

  const seedTemplates = async () => {
    if (!activeTenant) return;
    const sampleTemplates = [
      {
        name: 'Web Development Standard',
        description: 'Standard workflow for web projects.',
        tasks: [
          { title: 'Requirement Gathering', description: 'Meet with client to finalize specs.' },
          { title: 'UI/UX Design', description: 'Create wireframes and mockups.' },
          { title: 'Frontend Development', description: 'Build the React components.' },
          { title: 'Backend Integration', description: 'Connect to API and Database.' },
          { title: 'Testing & QA', description: 'Perform cross-browser testing.' }
        ]
      },
      {
        name: 'Solar Installation',
        description: 'Workflow for solar panel setup.',
        tasks: [
          { title: 'Site Assessment', description: 'Evaluate roof condition and sun exposure.' },
          { title: 'Permit Application', description: 'Submit documents to local authorities.' },
          { title: 'Equipment Procurement', description: 'Order panels and inverters.' },
          { title: 'Installation', description: 'Physical setup on site.' },
          { title: 'Grid Connection', description: 'Final inspection and activation.' }
        ]
      }
    ];

    try {
      const batch = writeBatch(db);
      sampleTemplates.forEach(t => {
        const ref = doc(collection(db, 'project_templates'));
        batch.set(ref, { ...t, tenantId: activeTenant.id });
      });
      await batch.commit();
      alert('Sample templates seeded!');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-500 rounded-2xl text-white shadow-lg shadow-blue-500/20">
            <Code size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Project Management</h2>
            <p className="text-sm text-gray-500">Track development stages, staff assignments, and project health.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {templates.length === 0 && (
            <button 
              onClick={seedTemplates}
              className="px-4 py-2 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-all text-sm"
            >
              Seed Templates
            </button>
          )}
          <button 
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2 bg-green-500 text-black font-bold rounded-xl hover:bg-green-600 transition-all shadow-lg shadow-green-500/20 flex items-center gap-2"
          >
            <Plus size={18} />
            New Project
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200">
        <div className="flex items-center gap-6">
          {[
            { id: 'board', label: 'Kanban Board', icon: <Layout size={18} /> },
            { id: 'list', label: 'All Projects', icon: <ListTodo size={18} /> },
            { id: 'templates', label: 'Templates', icon: <FileText size={18} /> },
            { id: 'activity', label: 'Activity Logs', icon: <History size={18} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 pb-4 text-sm font-bold transition-all relative ${
                activeTab === tab.id ? 'text-green-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.icon}
              {tab.label}
              {activeTab === tab.id && (
                <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-green-500 rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 pb-4 md:pb-0">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-1.5">
            <Filter size={14} className="text-gray-400" />
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-xs font-bold text-gray-600 outline-none bg-transparent"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-1.5">
            <UsersIcon size={14} className="text-gray-400" />
            <select 
              value={filterStaff}
              onChange={(e) => setFilterStaff(e.target.value)}
              className="text-xs font-bold text-gray-600 outline-none bg-transparent"
            >
              <option value="all">All Staff</option>
              {staff.map(s => (
                <option key={s.uid} value={s.uid}>{s.displayName || s.email}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-1.5">
            <Code size={14} className="text-gray-400" />
            <select 
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="text-xs font-bold text-gray-600 outline-none bg-transparent"
            >
              <option value="all">All Types</option>
              <option value="solar">Solar</option>
              <option value="compliance">Compliance</option>
              <option value="web_dev">Web Dev</option>
              <option value="app_dev">App Dev</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-1.5">
            <Search size={14} className="text-gray-400" />
            <input 
              type="text"
              placeholder="Client ID..."
              value={filterClientId}
              onChange={(e) => setFilterClientId(e.target.value)}
              className="text-xs font-bold text-gray-600 outline-none bg-transparent w-20"
            />
          </div>
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-1.5">
            <Calendar size={14} className="text-gray-400" />
            <input 
              type="date"
              value={filterStartDate}
              onChange={(e) => setFilterStartDate(e.target.value)}
              className="text-xs font-bold text-gray-600 outline-none bg-transparent"
            />
            <span className="text-gray-300">-</span>
            <input 
              type="date"
              value={filterEndDate}
              onChange={(e) => setFilterEndDate(e.target.value)}
              className="text-xs font-bold text-gray-600 outline-none bg-transparent"
            />
          </div>
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-1.5">
            <span className="text-xs font-bold text-gray-400">₦</span>
            <input 
              type="number"
              placeholder="Min"
              value={filterBudgetMin}
              onChange={(e) => setFilterBudgetMin(e.target.value)}
              className="text-xs font-bold text-gray-600 outline-none bg-transparent w-16"
            />
            <span className="text-gray-300">-</span>
            <input 
              type="number"
              placeholder="Max"
              value={filterBudgetMax}
              onChange={(e) => setFilterBudgetMax(e.target.value)}
              className="text-xs font-bold text-gray-600 outline-none bg-transparent w-16"
            />
          </div>
        </div>
      </div>

      {activeTab === 'board' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {boardColumns.map((column) => (
            <div key={column.id} className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-gray-900">{column.title}</h3>
                  <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">
                    {filteredProjects.filter(p => p.status === column.id).length}
                  </span>
                </div>
              </div>

              <div className={`p-2 rounded-2xl min-h-[600px] ${column.color} border border-dashed border-gray-200`}>
                <div className="space-y-3">
                  {filteredProjects.filter(p => p.status === column.id).map((project) => (
                    <motion.div
                      key={project.id}
                      layoutId={project.id}
                      onClick={() => setSelectedProject(project)}
                      className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm cursor-pointer hover:border-green-200 transition-colors group"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          project.type === 'web_dev' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'
                        }`}>
                          {project.type?.replace('_', ' ') || 'Other'}
                        </span>
                        <button className="text-gray-400 group-hover:text-gray-600">
                          <MoreHorizontal size={14} />
                        </button>
                      </div>
                      <h4 className="text-sm font-bold text-gray-900 mb-4">{project.name}</h4>
                      
                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
                        <div className="flex -space-x-2">
                          {project.assignedStaff?.slice(0, 2).map((s, i) => (
                            <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-[8px] font-bold">
                              {s?.charAt(0) || '?'}
                            </div>
                          ))}
                        </div>
                        <div className="flex items-center gap-3 text-gray-400">
                          <div className="flex items-center gap-1">
                            <Paperclip size={12} />
                            <span className="text-[10px]">2</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MessageSquare size={12} />
                            <span className="text-[10px]">5</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'list' && (
        <DataTable 
          data={filteredProjects} 
          columns={columns} 
          onRowClick={(p) => setSelectedProject(p)}
          searchPlaceholder="Search projects..."
        />
      )}

      {activeTab === 'templates' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">Project Templates</h3>
            <button 
              onClick={() => setIsCreateTemplateModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-black font-bold rounded-xl hover:bg-green-600 transition-all shadow-lg"
            >
              <Plus size={18} />
              Create Template
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map(template => (
              <div key={template.id} className="p-6 bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
                    <FileText size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{template.name}</h4>
                    <p className="text-xs text-gray-500">{template.tasks.length} pre-defined tasks</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-6 line-clamp-2">{template.description}</p>
                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Tasks</p>
                  {template.tasks.slice(0, 3).map((task, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-gray-600">
                      <CheckCircle2 size={12} className="text-green-500" />
                      {task.title}
                    </div>
                  ))}
                  {template.tasks.length > 3 && (
                    <p className="text-[10px] text-gray-400">+{template.tasks.length - 3} more tasks</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="p-12 text-center space-y-4">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-400">
            <History size={32} />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Activity Logs</h3>
          <p className="text-sm text-gray-500 max-w-xs mx-auto">
            View a detailed history of all project and task activities across your organization.
          </p>
        </div>
      )}

      {/* Project Detail Modal */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreateModalOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            />
            <motion.aside 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-50 flex flex-col"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-900">Create New Project</h3>
                <button onClick={() => setIsCreateModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-all">
                  <Plus className="rotate-45 text-gray-400" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Project Name</label>
                  <input 
                    type="text"
                    value={newProject.name}
                    onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="e.g. E-commerce Platform"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Description</label>
                  <textarea 
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500 h-32 resize-none"
                    placeholder="Describe the project goals..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase">Type</label>
                    <select 
                      value={newProject.type}
                      onChange={(e) => setNewProject({ ...newProject, type: e.target.value as any })}
                      className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option value="web_dev">Web Dev</option>
                      <option value="app_dev">App Dev</option>
                      <option value="solar">Solar</option>
                      <option value="compliance">Compliance</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase">Budget (₦)</label>
                    <input 
                      type="number"
                      value={newProject.budget}
                      onChange={(e) => setNewProject({ ...newProject, budget: parseInt(e.target.value) || 0 })}
                      className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase">Start Date</label>
                    <input 
                      type="date"
                      value={newProject.startDate}
                      onChange={(e) => setNewProject({ ...newProject, startDate: e.target.value })}
                      className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase">End Date (Optional)</label>
                    <input 
                      type="date"
                      value={newProject.endDate}
                      onChange={(e) => setNewProject({ ...newProject, endDate: e.target.value })}
                      className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Client ID</label>
                  <input 
                    type="text"
                    value={newProject.clientId}
                    onChange={(e) => setNewProject({ ...newProject, clientId: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="e.g. client_123"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Assigned Staff</label>
                  <div className="grid grid-cols-2 gap-2">
                    {staff.map(s => (
                      <button
                        key={s.uid}
                        onClick={() => {
                          const current = newProject.assignedStaff;
                          const updated = current.includes(s.uid)
                            ? current.filter(id => id !== s.uid)
                            : [...current, s.uid];
                          setNewProject({ ...newProject, assignedStaff: updated });
                        }}
                        className={`text-left p-2 rounded-lg border text-xs transition-all ${
                          newProject.assignedStaff.includes(s.uid)
                            ? 'bg-green-50 border-green-500 text-green-700'
                            : 'bg-white border-gray-100 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {s.displayName || s.email}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Template (Optional)</label>
                  <select 
                    value={newProject.templateId}
                    onChange={(e) => setNewProject({ ...newProject, templateId: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="">No Template</option>
                    {templates.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                  <p className="text-[10px] text-gray-400 italic">Selecting a template will auto-generate project tasks.</p>
                </div>
              </div>

              <div className="p-6 border-t border-gray-100 bg-gray-50">
                <button 
                  onClick={handleCreateProject}
                  disabled={!newProject.name}
                  className="w-full py-4 bg-green-500 text-black font-bold rounded-xl hover:bg-green-600 transition-all shadow-lg shadow-green-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create Project
                </button>
              </div>
            </motion.aside>
          </>
        )}

        {selectedProject && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProject(null)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            />
            <motion.aside 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-xl bg-white shadow-2xl z-50 flex flex-col"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                    <Code size={20} />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">{selectedProject.name}</h3>
                </div>
                <button onClick={() => setSelectedProject(null)} className="p-2 hover:bg-gray-100 rounded-lg transition-all">
                  <Plus className="rotate-45 text-gray-400" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8">
                <div className="grid grid-cols-3 gap-6">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Status</p>
                    <select 
                      value={selectedProject.status}
                      onChange={(e) => updateProjectStatus(selectedProject.id, e.target.value)}
                      className="w-full p-2 bg-gray-50 border border-gray-100 rounded-lg text-sm font-bold outline-none focus:ring-2 focus:ring-green-500"
                    >
                      {boardColumns.map(col => (
                        <option key={col.id} value={col.id}>{col.title}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Budget</p>
                    <p className="text-sm font-bold text-gray-900">₦{selectedProject.budget?.toLocaleString()}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Type</p>
                    <p className="text-sm font-bold text-gray-900 capitalize">{selectedProject.type?.replace('_', ' ')}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Start Date</p>
                    <p className="text-sm font-medium text-gray-700">{new Date(selectedProject.startDate).toLocaleDateString()}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">End Date</p>
                    <p className="text-sm font-medium text-gray-700">{selectedProject.endDate ? new Date(selectedProject.endDate).toLocaleDateString() : 'Not set'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Budget Utilization</p>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mt-1">
                      <div 
                        className={`h-full transition-all ${
                          (selectedProject.actualSpend / selectedProject.budget) > 0.9 ? 'bg-red-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${Math.min(((selectedProject.actualSpend || 0) / selectedProject.budget) * 100, 100)}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-gray-500 mt-1">
                      ₦{(selectedProject.actualSpend || 0).toLocaleString()} / ₦{selectedProject.budget?.toLocaleString()}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Log Expense</p>
                    <input 
                      type="number"
                      placeholder="Amount (₦)"
                      className="w-full p-2 bg-gray-50 border border-gray-100 rounded-lg text-xs outline-none focus:ring-2 focus:ring-green-500"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const amount = Number((e.target as HTMLInputElement).value);
                          if (amount > 0) {
                            logExpense(selectedProject.id, amount, 'Manual expense log');
                            (e.target as HTMLInputElement).value = '';
                          }
                        }
                      }}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                      <UsersIcon size={16} className="text-gray-400" />
                      Assigned Staff
                    </h4>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.assignedStaff?.map((staffId, i) => {
                      const staffMember = staff.find(s => s.uid === staffId);
                      return (
                        <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-full border border-gray-100">
                          <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-[8px] font-bold text-blue-600">
                            {staffMember?.displayName?.charAt(0) || staffMember?.email?.charAt(0) || '?'}
                          </div>
                          <span className="text-xs font-medium text-gray-700">{staffMember?.displayName || staffMember?.email || 'Unknown'}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Tasks Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                      <ListTodo size={16} className="text-gray-400" />
                      Tasks ({tasks.length})
                    </h4>
                    <button 
                      onClick={() => setIsAddTaskModalOpen(true)}
                      className="text-xs font-bold text-green-600 hover:text-green-700 flex items-center gap-1"
                    >
                      <Plus size={14} /> Add Task
                    </button>
                  </div>
                  <div className="space-y-3">
                    {tasks.length === 0 ? (
                      <p className="text-xs text-gray-400 italic">No tasks yet.</p>
                    ) : (
                      tasks.map(task => (
                        <div key={task.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-between group">
                          <div className="space-y-1">
                            <h5 className="text-sm font-bold text-gray-900">{task.title}</h5>
                            <p className="text-xs text-gray-500">{task.description}</p>
                            <div className="flex items-center gap-3 mt-2">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                task.status === 'done' ? 'bg-green-100 text-green-600' :
                                task.status === 'in_progress' ? 'bg-blue-100 text-blue-600' :
                                task.status === 'review' ? 'bg-purple-100 text-purple-600' :
                                'bg-gray-200 text-gray-600'
                              }`}>
                                {task.status.replace('_', ' ')}
                              </span>
                              <span className="text-[10px] text-gray-400">
                                Assigned to: {staff.find(s => s.uid === task.assignedTo)?.displayName || 'Unknown'}
                              </span>
                              <button 
                                onClick={() => setSelectedTaskForHistory(task.id)}
                                className="text-[10px] text-blue-600 hover:underline flex items-center gap-1"
                              >
                                <History size={10} /> View History
                              </button>
                            </div>
                            {task.dependencies?.length > 0 && (
                              <div className="flex items-center gap-1 mt-1">
                                <span className="text-[10px] text-gray-400">Depends on:</span>
                                {task.dependencies.map(depId => (
                                  <span key={depId} className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1 rounded">
                                    {tasks.find(t => t.id === depId)?.title || 'Unknown'}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          <select 
                            value={task.status}
                            onChange={(e) => updateTaskStatus(task.id, e.target.value)}
                            className="text-xs font-bold bg-white border border-gray-100 rounded-lg p-1 outline-none opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <option value="todo">Todo</option>
                            <option value="in_progress">In Progress</option>
                            <option value="review">Review</option>
                            <option value="done">Done</option>
                          </select>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                    <Paperclip size={16} className="text-gray-400" />
                    Project Documents
                  </h4>
                  <div className="grid grid-cols-1 gap-3">
                    {['Technical Specs.pdf', 'Design Assets.zip'].map((file, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 group hover:border-blue-200 transition-all cursor-pointer">
                        <div className="flex items-center gap-3">
                          <FileText size={18} className="text-gray-400 group-hover:text-blue-500" />
                          <span className="text-xs font-medium text-gray-700">{file}</span>
                        </div>
                        <ArrowUpRight size={14} className="text-gray-300 group-hover:text-blue-500" />
                      </div>
                    ))}
                    <button className="w-full py-3 border-2 border-dashed border-gray-100 rounded-xl text-xs font-bold text-gray-400 hover:bg-gray-50 hover:border-gray-200 transition-all flex items-center justify-center gap-2">
                      <Plus size={14} />
                      Upload Document
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-gray-100 bg-gray-50">
                <button className="w-full py-4 bg-[#0f172a] text-white font-bold rounded-xl hover:bg-black transition-all shadow-lg flex items-center justify-center gap-2">
                  <MessageSquare size={18} />
                  Open Discussion
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Add Task Modal */}
      <AnimatePresence>
        {isAddTaskModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddTaskModalOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-3xl shadow-2xl z-[70] p-8"
            >
              <h3 className="text-xl font-bold text-gray-900 mb-6">Add New Task</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Task Title</label>
                  <input 
                    type="text"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="e.g. Design Homepage"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Description</label>
                  <textarea 
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500 h-24 resize-none"
                    placeholder="Describe the task..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase">Assignee</label>
                    <select 
                      value={newTask.assignedTo}
                      onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
                      className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option value="">Select Staff</option>
                      {staff.map(s => (
                        <option key={s.uid} value={s.uid}>{s.displayName || s.email}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase">Due Date</label>
                    <input 
                      type="date"
                      value={newTask.dueDate}
                      onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                      className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Dependencies</label>
                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-2 bg-gray-50 rounded-xl border border-gray-100">
                    {tasks.map(t => (
                      <button
                        key={t.id}
                        onClick={() => {
                          const current = newTask.dependencies;
                          const updated = current.includes(t.id)
                            ? current.filter(id => id !== t.id)
                            : [...current, t.id];
                          setNewTask({ ...newTask, dependencies: updated });
                        }}
                        className={`px-2 py-1 rounded-lg border text-[10px] font-bold transition-all ${
                          newTask.dependencies.includes(t.id)
                            ? 'bg-blue-50 border-blue-500 text-blue-700'
                            : 'bg-white border-gray-100 text-gray-500'
                        }`}
                      >
                        {t.title}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-8">
                <button 
                  onClick={() => setIsAddTaskModalOpen(false)}
                  className="flex-1 py-3 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAddTask}
                  disabled={!newTask.title}
                  className="flex-1 py-3 bg-green-500 text-black font-bold rounded-xl hover:bg-green-600 transition-all disabled:opacity-50"
                >
                  Add Task
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Create Template Modal */}
      <AnimatePresence>
        {isCreateTemplateModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreateTemplateModalOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-3xl shadow-2xl z-[70] p-8"
            >
              <h3 className="text-xl font-bold text-gray-900 mb-6">Create Project Template</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Template Name</label>
                  <input 
                    type="text"
                    value={newTemplate.name}
                    onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="e.g. Standard Web Project"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Description</label>
                  <textarea 
                    value={newTemplate.description}
                    onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500 h-24 resize-none"
                    placeholder="Describe the template..."
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Default Tasks</label>
                  <div className="space-y-2">
                    {newTemplate.tasks.map((task, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <input 
                          type="text"
                          value={task.title}
                          onChange={(e) => {
                            const updated = [...newTemplate.tasks];
                            updated[i].title = e.target.value;
                            setNewTemplate({ ...newTemplate, tasks: updated });
                          }}
                          className="flex-1 p-2 text-xs border rounded"
                          placeholder="Task title"
                        />
                        <button 
                          onClick={() => {
                            const updated = newTemplate.tasks.filter((_, idx) => idx !== i);
                            setNewTemplate({ ...newTemplate, tasks: updated });
                          }}
                          className="text-red-500"
                        >
                          <Plus className="rotate-45" size={16} />
                        </button>
                      </div>
                    ))}
                    <button 
                      onClick={() => setNewTemplate({ ...newTemplate, tasks: [...newTemplate.tasks, { title: '', description: '' }] })}
                      className="text-xs font-bold text-green-600 flex items-center gap-1"
                    >
                      <Plus size={14} /> Add Task
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-8">
                <button 
                  onClick={() => setIsCreateTemplateModalOpen(false)}
                  className="flex-1 py-3 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleCreateTemplate}
                  disabled={!newTemplate.name}
                  className="flex-1 py-3 bg-green-500 text-black font-bold rounded-xl hover:bg-green-600 transition-all"
                >
                  Create Template
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Task History Modal */}
      <AnimatePresence>
        {selectedTaskForHistory && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedTaskForHistory(null)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[80]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-3xl shadow-2xl z-[90] p-8"
            >
              <h3 className="text-xl font-bold text-gray-900 mb-6">Task History</h3>
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                {taskHistory.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-8">No history recorded for this task.</p>
                ) : (
                  taskHistory.map(log => (
                    <div key={log.id} className="flex gap-3 relative pb-6 last:pb-0">
                      <div className="absolute left-2.5 top-6 bottom-0 w-0.5 bg-gray-100 last:hidden" />
                      <div className="w-5 h-5 rounded-full bg-blue-500 flex-shrink-0 z-10 flex items-center justify-center">
                        <History size={10} className="text-white" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-gray-900">
                          {log.type === 'assignment' ? 'Assignment Changed' : 'Status Updated'}
                        </p>
                        <p className="text-[10px] text-gray-500">
                          From <span className="font-bold">{staff.find(s => s.uid === log.fromValue)?.displayName || log.fromValue || 'None'}</span> to <span className="font-bold">{staff.find(s => s.uid === log.toValue)?.displayName || log.toValue}</span>
                        </p>
                        <p className="text-[10px] text-gray-400">
                          By {staff.find(s => s.uid === log.changedBy)?.displayName || 'System'} • {new Date(log.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <button 
                onClick={() => setSelectedTaskForHistory(null)}
                className="w-full mt-8 py-3 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-all"
              >
                Close
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

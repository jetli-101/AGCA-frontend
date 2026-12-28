import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchAllModules, updateModule, deleteModule } from '@/redux/slices/modulesSlice';
import { DefaultButton } from '@/components/Buttons';
import { TextInput } from '@/components/Forms';
import BreadCrumb from '@/components/BreadCrumb';
import ConfirmDialog from '@/components/ConfirmDialog';
import {
    IconChevronDown, IconChevronRight, IconFolder, IconFile,
    IconGripVertical, IconTrash, IconRefresh, IconSearch,
    IconArrowLeft, IconChevronUp, IconLoader2, IconApps,
    IconCircleCheckFilled, IconCircleXFilled,
} from '@tabler/icons-react';

interface TreeModule {
    id: string;
    name: string;
    text_id: string;
    description: string;
    url_path: string;
    icon: string;
    order_no: number;
    is_active: boolean;
    parent: string | null;
    children: TreeModule[];
}

function TreeNode({
    module, level = 0, expandedNodes, toggleNode, onDelete,
}: {
    module: TreeModule;
    level?: number;
    expandedNodes: Set<string>;
    toggleNode: (id: string) => void;
    onDelete: (mod: TreeModule) => void;
}) {
    const hasChildren = module.children.length > 0;
    const isExpanded = expandedNodes.has(module.id);

    return (
        <div>
            <div
                className="group flex items-center rounded-md px-3 py-2 hover:bg-gray-50"
                style={{ marginLeft: `${level * 24}px` }}
            >
                <div className="flex min-w-0 flex-1 items-center">
                    <IconGripVertical className="mr-2 h-4 w-4 text-gray-300 opacity-0 transition-opacity group-hover:opacity-100" />

                    {hasChildren ? (
                        <button
                            onClick={() => toggleNode(module.id)}
                            className="mr-2 rounded p-0.5 hover:bg-gray-200"
                        >
                            {isExpanded
                                ? <IconChevronDown className="h-4 w-4 text-gray-500" />
                                : <IconChevronRight className="h-4 w-4 text-gray-500" />}
                        </button>
                    ) : (
                        <div className="mr-2 w-5" />
                    )}

                    <div className="mr-3">
                        {hasChildren
                            ? <IconFolder className="h-5 w-5 text-orange-500" />
                            : <IconFile className="h-5 w-5 text-gray-400" />}
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-medium text-gray-800">{module.name}</span>
                            <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-500">#{module.order_no}</span>
                            {module.is_active
                                ? <span className="inline-flex items-center gap-0.5 text-[10px] text-green-600"><IconCircleCheckFilled size={10} /> Active</span>
                                : <span className="inline-flex items-center gap-0.5 text-[10px] text-red-500"><IconCircleXFilled size={10} /> Inactive</span>}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-400">
                            <span>{module.text_id}</span>
                            {module.url_path && (
                                <>
                                    <span>&bull;</span>
                                    <span className="font-mono text-blue-500">{module.url_path}</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                        onClick={() => onDelete(module)}
                        className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                    >
                        <IconTrash size={14} />
                    </button>
                </div>
            </div>

            {hasChildren && isExpanded && (
                <div>
                    {module.children.map((child) => (
                        <TreeNode
                            key={child.id}
                            module={child}
                            level={level + 1}
                            expandedNodes={expandedNodes}
                            toggleNode={toggleNode}
                            onDelete={onDelete}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default function ModuleTreeView() {
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();
    const { modules, loading } = useSelector((state: RootState) => state.modules);

    const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
    const [searchQuery, setSearchQuery] = useState('');
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [selectedModule, setSelectedModule] = useState<any>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => { dispatch(fetchAllModules()); }, [dispatch]);

    const moduleList = Array.isArray(modules) ? modules : [];

    const treeData = useMemo(() => {
        const query = searchQuery.toLowerCase();
        const filtered = query
            ? moduleList.filter((m) =>
                m.name.toLowerCase().includes(query) ||
                m.text_id.toLowerCase().includes(query) ||
                (m.description && m.description.toLowerCase().includes(query)))
            : moduleList;

        const moduleMap = new Map<string, TreeModule>();
        const roots: TreeModule[] = [];

        filtered.forEach((m) => {
            moduleMap.set(m.id, { ...m, children: [] });
        });

        filtered.forEach((m) => {
            const node = moduleMap.get(m.id)!;
            if (m.parent && moduleMap.has(m.parent)) {
                moduleMap.get(m.parent)!.children.push(node);
            } else {
                roots.push(node);
            }
        });

        const sort = (nodes: TreeModule[]) => {
            nodes.sort((a, b) => a.order_no - b.order_no);
            nodes.forEach((n) => { if (n.children.length) sort(n.children); });
        };
        sort(roots);
        return roots;
    }, [moduleList, searchQuery]);

    useEffect(() => {
        if (searchQuery) {
            const newExpanded = new Set(expandedNodes);
            moduleList.forEach((m) => { if (m.parent) newExpanded.add(m.parent); });
            setExpandedNodes(newExpanded);
        }
    }, [searchQuery]);

    const analytics = useMemo(() => {
        const parents = moduleList.filter((m) => !m.parent);
        const children = moduleList.filter((m) => m.parent);
        return { total: moduleList.length, parents: parents.length, children: children.length };
    }, [moduleList]);

    const toggleNode = (id: string) => {
        const next = new Set(expandedNodes);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setExpandedNodes(next);
    };

    const expandAll = () => {
        setExpandedNodes(new Set(moduleList.map((m) => m.id)));
    };

    const collapseAll = () => {
        setExpandedNodes(new Set());
    };

    const handleDelete = async () => {
        if (!selectedModule) return;
        setSubmitting(true);
        try {
            await dispatch(deleteModule(selectedModule.id)).unwrap();
            toast.success('Module deleted');
            dispatch(fetchAllModules());
        } catch { toast.error('Failed to delete module'); }
        finally { setSubmitting(false); setConfirmOpen(false); setSelectedModule(null); }
    };

    if (loading && moduleList.length === 0) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <IconLoader2 className="h-10 w-10 animate-spin text-orange-500" />
                    <p className="text-sm text-gray-500">Loading module tree...</p>
                </div>
            </div>
        );
    }


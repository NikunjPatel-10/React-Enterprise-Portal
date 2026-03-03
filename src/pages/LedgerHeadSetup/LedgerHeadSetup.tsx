import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
    ReactFlow,
    Controls,
    Background,
    MarkerType,
    BackgroundVariant,
    Node,
    Edge,
    ReactFlowProvider,
    useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import './LedgerHeadSetup.css';

import { AddCircular, ArrowDown, LineEdge } from '../../shared/utilities/assets/shared.assets';
import SearchBar from '../../shared/components/Inputs/SearchBar/SearchBar';
import Button from '../../shared/components/Buttons/Button';
import SelectPopover from "../../shared/components/Popover/SelectPopover.tsx";
import DetailsDrawer from './components/DetailsDrawer/DetailsDrawer';
import { useLedgerHeadNodeContext } from '../../store/NodeContexts/LedgerHeadNodeContext';
import CustomLedgerHeadNode from './components/CustomLedgerHeadNode/CustomLedgerHeadNode';
import { handlePopoverMenuClose } from '../../shared/utilities/functions/popoverMenuClose.ts';
import { ROUTES } from "../../core/utilities/constants/routes.tsx";
import { useBreadcrumb } from "../../store/breadcrumbContext.tsx";
import { ROUTE_LABELS } from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import { LEDGERHEAD_FORM_STRINGS } from './utilities/constants/strings.tsx';

interface LedgerHeadNodeData {
    type: 'ledgerHead';
    children: string[];
    id: string;
    ledgerHeadName?: string;
    ledgerHeadCode?: string;
    accountNature?: string;
    category?: string;
    isSystemAccount?: boolean;
    parentId?: string;
    collapsed?: boolean;
    onViewDetails?: (data: LedgerHeadNodeData) => void;
    onCollapse?: (id: string, collapsed: boolean) => void;
    [key: string]: any;
}

interface LedgerHeadNode extends Node {
    data: LedgerHeadNodeData;
}

const NODE_WIDTH = 280;
const NODE_HEIGHT = 310;
const VERTICAL_GAP = 100;
const ROOT_Y = 100;

const LedgerHeadSetup = () => {
    const { nodes: initialNodes, refreshData } = useLedgerHeadNodeContext();
    const [rawNodes, setRawNodes] = useState<LedgerHeadNode[]>([]);
    const [searchValue, setSearchValue] = useState('');
    const [selectedNode, setSelectedNode] = useState<LedgerHeadNodeData | null>(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [totalLedgerHeads, setTotalLedgerHeads] = useState(0);
    const [queryParams] = useSearchParams();
    const ledgerHeadId = queryParams.get('ledgerHeadId');

    const navigate = useNavigate();
    const { setCenter, fitView } = useReactFlow();
    const { setBreadcrumbs } = useBreadcrumb();

    // Breadcrumbs
    useEffect(() => {
        setBreadcrumbs([
            { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
            { label: ROUTE_LABELS[ROUTES.LEDGER_HEAD_SETUP], link: ROUTES.LEDGER_HEAD_SETUP, active: true }
        ]);
    }, [setBreadcrumbs]);

  // ADD THIS: Explicit initial load on component mount (optional but recommended for clarity)


    // Sync nodes from context
    useEffect(() => {
        console.log("initialNodes",initialNodes)
            setRawNodes(initialNodes.map(node => ({
                ...node,
                data: { ...node.data, id: node.id, collapsed: false }
            })));
    }, [initialNodes]);

    // === FILTERS ===
    const [statusFilter, setStatusFilter] = useState({ Active: false, InActive: false });
    const [systemAccountFilter, setSystemAccountFilter] = useState({ Yes: false, No: false });
    const [categoryTypeFilter, setCategoryTypeFilter] = useState({
        "BALANCE SHEET": false,
        "PROFIT AND LOSS ACCOUNT": false,
        "MANUFACTURING ACCOUNT": false,
        "TRADING ACCOUNT": false,
    });

    const selectedStatus = Object.keys(statusFilter).find(k => statusFilter[k]) || 'Active';
    const selectedSystemAccount = Object.keys(systemAccountFilter).find(k => systemAccountFilter[k]) || null;
    const selectedCategoryType = Object.keys(categoryTypeFilter).find(k => categoryTypeFilter[k]) || "";

    useEffect(() => {
        const isActive = selectedStatus === "Active" ? 'ACTIVE' : selectedStatus === "InActive" ? 'INACTIVE' : null;
        const isSystemAccount = selectedSystemAccount === "Yes" ? true : selectedSystemAccount === "No" ? false : null;
        const category = selectedCategoryType || undefined;

        refreshData(isActive, isSystemAccount, category);
    }, [selectedStatus, selectedSystemAccount, selectedCategoryType, refreshData]);

    const StatusOptions = [
        { value: "Active", label: "Active" },
        { value: "InActive", label: "In Active" },
    ];

    const SystemAccountOptions = [
        { value: "", label: "All Ledger Heads" },
        { value: "Yes", label: "System Generated" },
        { value: "No", label: "User Created" },
    ];

    const CategoryOptions = [
        { label: "Balance Sheet", value: "BALANCE SHEET" },
        { label: "Profit & Loss Account", value: "PROFIT AND LOSS ACCOUNT" },
        { label: "Manufacturing Account", value: "MANUFACTURING ACCOUNT" },
        { label: "Trading Account", value: "TRADING ACCOUNT" },
    ];

    const handleStatusSelect = (value: string) => {
        setStatusFilter({ Active: false, InActive: false, [value]: true });
    };

    const handleSystemAccountSelect = (value: string) => {
        setSystemAccountFilter({ Yes: value === "Yes", No: value === "No" });
    };

    const handleCategoryTypeSelect = (value: string) => {
        const reset = Object.fromEntries(Object.keys(categoryTypeFilter).map(k => [k, false]));
        setCategoryTypeFilter({ ...reset, [value]: true });
    };

    const handleViewDetails =  (data: LedgerHeadNodeData) => {
        const parent = rawNodes.find(n => n.id === data.parentId);
        const subNames = (data.children || [])
            .map(id => rawNodes.find(n => n.id === id)?.data.ledgerHeadName || '')
            .filter(Boolean);
        setSelectedNode({
            ...data,
            parentLedgerHeadName: parent?.data.ledgerHeadName || 'None',
            subLedgerHeadNames: subNames,
            id: data.id,
        });
        setIsDrawerOpen(true);
    }
    // Search logic
    const nodeMatchesSearch = useCallback((node: LedgerHeadNode) => {
        if (!searchValue.trim()) return true;
        const s = searchValue.toLowerCase();
        return (
            node.data.ledgerHeadName?.toLowerCase().includes(s) ||
            node.data.ledgerHeadCode?.toLowerCase().includes(s) ||
            node.data.accountNature?.toLowerCase().includes(s) ||
            node.data.category?.toLowerCase().includes(s)
        );
    }, [searchValue]);

    // Get visible nodes (handles collapse + search)
    const visibleNodesRaw = useMemo(() => {
        const visible: LedgerHeadNode[] = [];
        const stack: { node: LedgerHeadNode; parentCollapsed: boolean }[] = [];

        const roots = rawNodes.filter(n => !rawNodes.some(p => p.data.children?.includes(n.id)));
        roots.forEach(r => stack.push({ node: r, parentCollapsed: false }));

        while (stack.length > 0) {
            const { node, parentCollapsed } = stack.pop()!;
            const collapsed = node.data.collapsed || false;
            const matches = nodeMatchesSearch(node);

            if (!parentCollapsed ) {
                visible.push(node);
            }

            if (!parentCollapsed && !collapsed ) {
                const children = (node.data.children || [])
                    .map(id => rawNodes.find(n => n.id === id))
                    .filter(Boolean) as LedgerHeadNode[];

                children.reverse().forEach(child => stack.push({ node: child, parentCollapsed: false }));
            }
        }

        return visible;
    }, [rawNodes, searchValue, nodeMatchesSearch]);

    // Layout calculation
    const positions = useMemo(() => {
        const pos = new Map<string, { x: number; y: number }>();
        const parentToChildren = new Map<string, string[]>();
        const childToParent = new Map<string, string>();
        const depthMap = new Map<string, number>();
        const subtreeWidth = new Map<string, number>();

        visibleNodesRaw.forEach(node => {
            const children = (node.data.children || []).filter(id => visibleNodesRaw.some(n => n.id === id));
            parentToChildren.set(node.id, children);
            children.forEach(c => childToParent.set(c, node.id));
        });

        const getDepth = (id: string): number => {
            if (depthMap.has(id)) return depthMap.get(id)!;
            const parent = childToParent.get(id);
            const d = parent ? getDepth(parent) + 1 : 0;
            depthMap.set(id, d);
            return d;
        };

        visibleNodesRaw.forEach(n => getDepth(n.id));

        const getSubtreeWidth = (id: string): number => {
            if (subtreeWidth.has(id)) return subtreeWidth.get(id)!;
            const depth = depthMap.get(id) || 0;
            const spacing = 80 + depth * 60;
            const min = NODE_WIDTH + spacing;

            const children = parentToChildren.get(id) || [];
            if (children.length === 0) {
                subtreeWidth.set(id, min);
                return min;
            }

            const total = children.reduce((sum, c) => sum + getSubtreeWidth(c), 0);
            const width = Math.max(min, total);
            subtreeWidth.set(id, width);
            return width;
        };

        visibleNodesRaw.forEach(n => getSubtreeWidth(n.id));

        const placeNode = (id: string, centerX: number, y: number) => {
            pos.set(id, { x: centerX, y });
            const children = parentToChildren.get(id) || [];
            if (children.length === 0) return;

            let currentX = centerX - children.reduce((s, c) => s + getSubtreeWidth(c), 0) / 2;

            children.forEach(childId => {
                const w = getSubtreeWidth(childId);
                placeNode(childId, currentX + w / 2, y + NODE_HEIGHT + VERTICAL_GAP);
                currentX += w;
            });
        };

        const roots = visibleNodesRaw.filter(n => !childToParent.has(n.id));
        let currentX = -roots.reduce((s, r) => s + getSubtreeWidth(r.id), 0) / 2;

        roots.forEach(root => {
            const w = getSubtreeWidth(root.id);
            placeNode(root.id, currentX + w / 2, ROOT_Y);
            currentX += w;
        });

        return pos;
    }, [visibleNodesRaw]);

    // Final nodes with layout + props
    const nodes = useMemo(() => {
        return visibleNodesRaw.map(node => ({
            ...node,
            position: positions.get(node.id) || { x: 0, y: 0 },
            data: {
                ...node.data,
                onViewDetails: handleViewDetails ,
                onCollapse: (id: string, collapsed: boolean) => {
                    setRawNodes(prev => prev.map(n =>
                        n.id === id ? { ...n, data: { ...n.data, collapsed } } : n
                    ));
                },
                matchesSearch: nodeMatchesSearch(node),
                searchActive: !!searchValue.trim(),
            },
            draggable: false,
                style: {
                    filter:
                      searchValue &&  !nodeMatchesSearch(node) ? 'blur(3px)' : 'none',
                    transition: 'filter 0.3s ease, border 0.3s ease',
                  },
        }));
    }, [visibleNodesRaw, positions, rawNodes, searchValue, nodeMatchesSearch]);

    // Edges
    const edges = useMemo(() => {
        const list: Edge[] = [];

        nodes.forEach(node => {
            if (node.data.collapsed) return;

            (node.data.children || []).forEach((childId: string) => {
                if (nodes.some(n => n.id === childId)) {
                    list.push({
                        id: `e${node.id}-${childId}`,
                        source: node.id,
                        target: childId,
                        type: 'smoothstep',
                        markerEnd: {
                            type: MarkerType.Arrow,
                            color: '#7859ED',
                            width: 14,
                            height: 14,
                        },
                        style: { stroke: '#7859ED', strokeWidth: 2 },
                    });
                }
            });
        });

        return list;
    }, [nodes]);

    useEffect(() => {
        if ((ledgerHeadId) && nodes.length > 0) {
          const targetNode = nodes.find(n => n.id === ledgerHeadId);
          if (targetNode) {
            handleViewDetails(targetNode.data);
          } else {
            // console.warn('No node found for paramId:', paramId);
          }
        }
      }, [ledgerHeadId,nodes]);

    // Total count
    useEffect(() => {
        setTotalLedgerHeads(rawNodes.length);
    }, [rawNodes]);

    // Auto center on load
    useEffect(() => {
        if (nodes.length > 0) {
            setTimeout(() => {
                fitView({ padding: 0.3, maxZoom: 0.8, duration: 800 });
            }, 100);
        }
    }, [nodes, fitView]);

    const matchingCount = searchValue.trim() ? nodes.length : 0;

    return (
        <div className="canvas-wrapper">
            <header className="header">
                <div className="header-title-container">
                    <img src={LineEdge} alt="chart icon" />
                    <div className="header-text">
                        <h1 className="header-title">Ledger Head</h1>
                        <p className="header-subtitle">
                            {searchValue.trim() ? (
                                <>Search Results: {matchingCount} of {totalLedgerHeads} Ledger Head{totalLedgerHeads > 1 ? 's' : ''}</>
                            ) : (
                                <>Total: {totalLedgerHeads} Ledger Head{totalLedgerHeads > 1 ? 's' : ''}</>
                            )}
                        </p>
                    </div>
                </div>

                <div className="header-actions">
                    <div className="ledgerhead-search-filter-container">
                        <SearchBar
                            placeholder={LEDGERHEAD_FORM_STRINGS.SEARCH_PLACEHOLDER_TEXT}
                            onChange={v => setSearchValue(v)}
                            searchValue={searchValue}
                        />
                    </div>

                    <div className="header-actions-right">
                        <SelectPopover
                            border
                            trigger={<div className="dropdown">
                                <span>{selectedStatus ? StatusOptions.find(o => o.value === selectedStatus)?.label || "Status" : "Status"}
                                </span>
                                <span className="dropdown-arrow"><img src={ArrowDown} alt="Dropdown" /></span>
                            </div>}
                            options={StatusOptions}
                            onSelect={handleStatusSelect}
                            selectedValue={selectedStatus}
                            position="left"
                        />

                        <SelectPopover
                            border
                            trigger={<div className="dropdown">
                                <span>{selectedSystemAccount ? SystemAccountOptions.find(o => o.value === selectedSystemAccount)?.label || "All Ledger Heads" : "All Ledger Heads"} </span>
                                <span className="dropdown-arrow"><img src={ArrowDown} alt="Dropdown" /></span>
                                </div>}
                            options={SystemAccountOptions}
                            onSelect={handleSystemAccountSelect}
                            selectedValue={selectedSystemAccount}
                            position="left"
                        />

                        <SelectPopover
                            border
                            trigger={<div className="dropdown">
                                <span>{selectedCategoryType ? CategoryOptions.find(o => o.value === selectedCategoryType)?.label || "Category Type" : "Category Type"} </span>
                                <span className="dropdown-arrow"><img src={ArrowDown} alt="Dropdown" /></span>
                                </div>}
                            options={CategoryOptions}
                            onSelect={handleCategoryTypeSelect}
                            selectedValue={selectedCategoryType}
                            position="left"
                        />

                        <Button
                            variant="primary"
                            className="add-new-node-btn"
                            onClick={() => navigate(ROUTES.CREATE_LEDGER_HEAD)}
                        >
                            Add Ledger Head <img src={AddCircular} height={28} />
                        </Button>
                    </div>
                </div>
            </header>

            <div className="canvas-container">
                <ReactFlowProvider>
                    <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        nodeTypes={{ custom: CustomLedgerHeadNode }}
                        nodesDraggable={false}
                        nodesConnectable={false}
                        elementsSelectable={false}
                        selectionOnDrag={false}
                        panOnDrag={true}
                        panOnScroll={true}
                        zoomOnScroll={true}
                        zoomOnDoubleClick={true}
                        preventScrolling={false}
                        minZoom={0.1}
                        maxZoom={5}
                        defaultEdgeOptions={{
                            type: 'smoothstep',
                            markerEnd: { type: MarkerType.Arrow, color: '#7859ED' },
                            style: { stroke: '#7859ED', strokeWidth: 2 },
                        }}
                        onNodeClick={handlePopoverMenuClose}
                        onPaneClick={handlePopoverMenuClose}
                    >
                        <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
                        <Controls showFitView />
                    </ReactFlow>
                </ReactFlowProvider>
            </div>

            <DetailsDrawer
                isOpen={isDrawerOpen}
                onClose={() => {
                    setIsDrawerOpen(false);
                    setSelectedNode(null);
                }}
                nodeData={selectedNode}
            />
        </div>
    );
};

export default LedgerHeadSetup;
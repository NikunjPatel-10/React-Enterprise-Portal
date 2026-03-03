import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ReactFlow,
  Controls,
  Background,
  MarkerType,
  Edge,
  BackgroundVariant,
  Node,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import './DepartmentSetup.css';
import { OPTION_TO_OPTION_MAP } from '../../shared/utilities/constants/department.constant';
import { AddCircular, Download, LineEdge } from '../../shared/utilities/assets/shared.assets';
import SearchBar from '../../shared/components/Inputs/SearchBar/SearchBar';
import Button from '../../shared/components/Buttons/Button';
import PopoverMenu from '../../shared/components/Popover/Popover';
import DetailsDrawer from './components/DetailsDrawer/DetailsDrawer';
import CustomNodeComponent from './components/customNode/customNode';
import { useNodeContext } from '../../store/NodeContexts/DepartmentNodeContext';
import FiltersDrawer from './FiltersDrawer/FiltersDrawer';
import EmptyTable from '../../shared/components/EmptyTable/EmptyTable';
import { handlePopoverMenuClose } from '../../shared/utilities/functions/popoverMenuClose';
import { ROUTES } from '../../core/utilities/constants/routes';
import { ROUTE_LABELS } from '../../shared/components/BreadCrumb/BreadCrumb';
import { useBreadcrumb } from '../../store/breadcrumbContext';
import { lockScroll, unlockScroll } from '../../shared/utilities/functions/scrollLock';
import { getSystemUser } from '../../shared/utilities/services/shared.service';

interface DepartmentNodeData {
  type: 'department' | 'designation';
  children: string[];
  id?: string;
  departmentTitle?: string;
  departmentCode?: string;
  designationName?: string;
  designationCode?: string;
  contactDetails?: {
    contactPersonName?: string;
    emailAddress?: string;
    contactNumber?: {
      countryCode?: string;
      number?: string;
    };
  };
  reportingTo?: string;
  designationCount?: number;
  onViewDetails?: (data: DepartmentNodeData) => void;
  parentId?: string;
  rolesAndResponsibilities?: string[];
  workingTime?: {
    from?: { hour?: string | number; minute?: string | number; meridiem?: string } | string;
    to?: { hour?: string | number; minute?: string | number; meridiem?: string } | string;
    totalHours?: string | number;
  };
  hrSalaryCode?: string;
  parentDesignationId?: string;
  [key: string]: any;
}

interface DepartmentNode extends Node {
  data: DepartmentNodeData;
}

const NODE_WIDTH = 280;
const NODE_HEIGHT = 310;
const BASE_SPACING_X = 100;
const ROOT_Y = 100;

const DepartmentSetup = () => {
  const { nodes: initialNodes } = useNodeContext();
  const [rawNodes, setRawNodes] = useState<DepartmentNode[]>([]);
  const [selectedNode, setSelectedNode] = useState<DepartmentNodeData | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [totalDepartments, setTotalDepartments] = useState(0);
  const [totalDesignations, setTotalDesignations] = useState(0);
  const [searchValue, setSearchValue] = useState('');
  const [systemUserData, setSystemUserData] = useState<any>([])
  const navigate = useNavigate();
  const [queryParams] = useSearchParams();
  const departmentId = queryParams.get('departmentId');
  const designationId = queryParams.get('designationId');
  const { setCenter, fitView, getViewport } = useReactFlow();

  const { setBreadcrumbs } = useBreadcrumb(); // Add breadcrumb hook

  // Set breadcrumbs on component mount
  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.DEPARTMENT_SETUP], // Fallback label if not defined
        link: ROUTES.DEPARTMENT_SETUP,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);

  useEffect(() => {
    console.log('Initial nodes:', JSON.stringify(initialNodes, null, 2));
    if (initialNodes && initialNodes.length > 0) {
      setRawNodes(initialNodes);
    } else {
      console.warn('initialNodes is empty or null');
    }
  }, [initialNodes]);

  const matchingNodeIds = useMemo(() => {
    if (!searchValue) return new Set<string>();
    const lowerSearch = searchValue.toLowerCase();
    const ids = new Set<string>();
    rawNodes.forEach((node) => {
      const data = node.data;
      if (
        (data.departmentTitle && data.departmentTitle.toLowerCase().includes(lowerSearch)) ||
        (data.designationName && data.designationName.toLowerCase().includes(lowerSearch)) ||
        (data.departmentCode && data.departmentCode.toLowerCase().includes(lowerSearch)) ||
        (data.designationCode && data.designationCode.toLowerCase().includes(lowerSearch))
      ) {
        ids.add(node.id);
      }
    });
    return ids;
  }, [rawNodes, searchValue]);

  const positions = useMemo(() => {
    const nodes = rawNodes;
    const parentChildMap = new Map<string, string[]>();
    const childParentMap = new Map<string, string>();
    const nodeDepths = new Map<string, number>();
    const subtreeWidths = new Map<string, number>();
    const pos = new Map<string, { x: number; y: number }>();

    nodes.forEach((node) => {
      const kids = Array.isArray(node.data.children) ? node.data.children : [];
      parentChildMap.set(node.id, kids);
      kids.forEach((cid) => childParentMap.set(cid, node.id));
    });

    const depthOf = (id: string): number => {
      if (nodeDepths.has(id)) return nodeDepths.get(id)!;
      const p = childParentMap.get(id);
      const d = p ? depthOf(p) + 1 : 0;
      nodeDepths.set(id, d);
      return d;
    };
    nodes.forEach((n) => depthOf(n.id));

    const subtreeWidth = (id: string): number => {
      if (subtreeWidths.has(id)) return subtreeWidths.get(id)!;
      const depth = nodeDepths.get(id) || 0;
      const depthSpacingX = BASE_SPACING_X * (1 + depth * 0.8);
      const minWidth = NODE_WIDTH + depthSpacingX;

      const children = parentChildMap.get(id) || [];
      if (!children.length) {
        subtreeWidths.set(id, minWidth);
        return minWidth;
      }
      const sum = children.map(subtreeWidth).reduce((a, b) => a + b, 0);
      const width = Math.max(minWidth, sum);
      subtreeWidths.set(id, width);
      return width;
    };
    nodes.forEach((n) => subtreeWidth(n.id));

    const place = (id: string, centerX: number, y: number) => {
      pos.set(id, { x: centerX, y });
      const children = parentChildMap.get(id) || [];
      if (!children.length) return;

      const childWidths = children.map((cid) => subtreeWidths.get(cid)!);
      const total = childWidths.reduce((a, b) => a + b, 0);
      let currentX = centerX - total / 2;

      children.forEach((cid, idx) => {
        const w = childWidths[idx];
        const cx = currentX + w / 2;
        place(cid, cx, y + NODE_HEIGHT);
        currentX += w;
      });
    };

    const roots = nodes.filter((n) => !childParentMap.has(n.id));
    if (!roots.length) return pos;

    const rootWidths = roots.map((r) => subtreeWidths.get(r.id)!);
    const totalWidth = rootWidths.reduce((a, b) => a + b, 0);
    let currentX = 0; // Center the graph at x = 0

    roots.forEach((r, i) => {
      const w = rootWidths[i];
      const cx = currentX + w / 2;
      place(r.id, cx, ROOT_Y);
      currentX += w;
    });

    return pos;
  }, [rawNodes]);

  const layoutedNodes: DepartmentNode[] = useMemo(() => {
    const childParentMap = new Map<string, string>();
  
    rawNodes.forEach((node) => {
      const kids = Array.isArray(node.data.children) ? node.data.children : [];
      kids.forEach((cid: string) => childParentMap.set(cid, node.id));
    });
  
    return rawNodes.map((n) => {
      const subDepartments = (n.data.children || []).filter(
        (cid: string) => rawNodes.find((r) => r.id === cid)?.data.type === 'department'
      );
      const subDesignations = (n.data.children || []).filter(
        (cid: string) => rawNodes.find((r) => r.id === cid)?.data.type === 'designation'
      );
  
      const hasParent = childParentMap.has(n.id); // ✅ KEY LINE
  
      return {
        ...n,
        position: positions.get(n.id) || n.position || { x: 0, y: 0 },
        data: {
          ...n.data,
          id: n.id,
          onViewDetails: handleViewDetails,
          subDepartmentCount: subDepartments.length,
          subDesignationCount: subDesignations.length,
          hasParent, // ✅ pass to CustomNode
        },
        style: {
          filter:
            searchValue && !matchingNodeIds.has(n.id) ? 'blur(3px)' : 'none',
          transition: 'filter 0.3s ease, border 0.3s ease',
        },
      };
    });
  }, [rawNodes, positions, searchValue, matchingNodeIds]);
  

  const edges: Edge[] = useMemo(() => {
    const list: Edge[] = [];
    const mapById = new Map(layoutedNodes.map((n) => [n.id, n]));
    layoutedNodes.forEach((node) => {
      const allowed = OPTION_TO_OPTION_MAP[node.data.type] || [];
      const kids = Array.isArray(node.data.children) ? node.data.children : [];
      kids.forEach((childId) => {
        const child = mapById.get(childId);
        if (!child) return;
        if (!allowed.some((o) => o.label === child.data.type)) return;

        const id = `e${node.id}-${childId}`;
        const isDottedEdge =
          (node.data.type === 'department' && child.data.type === 'designation') ||
          (node.data.type === 'designation' && child.data.type === 'designation');

        list.push({
          id,
          source: node.id,
          target: childId,
          sourceHandle: 'source',
          targetHandle: 'target',
          type: 'smoothstep',
          markerEnd: {
            type: MarkerType.Arrow,
            color: '#7859ED',
            width: 14,
            height: 14,
            strokeWidth: 1,
          },
          style: {
            strokeWidth: 2,
            stroke: '#7859ED',
            strokeDasharray: isDottedEdge ? '5,5' : undefined,
            filter:
              searchValue && (!matchingNodeIds.has(node.id) || !matchingNodeIds.has(childId))
                ? 'blur(2px)'
                : 'none',
            transition: 'filter 0.3s ease',
          },
        });
      });
    });
    return list;
  }, [layoutedNodes, searchValue, matchingNodeIds]);

  useEffect(() => {
    const dept = layoutedNodes.filter((n) => n.data.type === 'department').length;
    const desig = layoutedNodes.filter((n) => n.data.type === 'designation').length;
    setTotalDepartments(dept);
    setTotalDesignations(desig);
  }, [layoutedNodes]);

  const onConnect = useCallback(
    (params: { source: string; target: string }) => {
      const sourceNode = rawNodes.find((n) => n.id === params.source);
      const targetNode = rawNodes.find((n) => n.id === params.target);
      if (!sourceNode || !targetNode) return;

      const allowed = OPTION_TO_OPTION_MAP[sourceNode.data.type] || [];
      if (!allowed.some((o) => o.label === targetNode.data.type)) return;

      setRawNodes((prev) =>
        prev.map((n) =>
          n.id === sourceNode.id
            ? {
              ...n,
              data: {
                ...n.data,
                children: [...(Array.isArray(n.data.children) ? n.data.children : []), targetNode.id],
              },
            }
            : n
        )
      );
    },
    [rawNodes]
  );

  function handleViewDetails(nodeData: DepartmentNodeData) {
    const childParentMap = new Map<string, string>();
    rawNodes.forEach((node) => {
      const kids = Array.isArray(node.data.children) ? node.data.children : [];
      kids.forEach((cid: string) => childParentMap.set(cid, node.id));
    });
    const parentId = childParentMap.get(nodeData.id);
    const parent = rawNodes.find((n) => n.id === parentId);
    const subDepartmentNames = (nodeData.children || []).filter((cid: string) => {
      const child = rawNodes.find((n) => n.id === cid);
      return child?.data?.type === 'department';
    }).map((cid: string) => {
      const child = rawNodes.find((n) => n.id === cid);
      return child?.data?.departmentTitle || 'Unknown';
    });
    const subDesignationNames = (nodeData.children || []).filter((cid: string) => {
      const child = rawNodes.find((n) => n.id === cid);
      return child?.data?.type === 'designation';
    }).map((cid: string) => {
      const child = rawNodes.find((n) => n.id === cid);
      return child?.data?.designationName || 'Unknown';
    });
    const enriched: DepartmentNodeData = {
      ...nodeData,
      parentDepartmentName:
        parent?.data?.departmentTitle || parent?.data?.designationName || 'None',
      subDepartmentNames,
      subDesignationNames,
    };
    setSelectedNode(enriched);
    setIsDrawerOpen(true);
  }

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedNode(null);
  };
  const closeFilters = () => setIsFilterDrawerOpen(false);



  const graphReady = layoutedNodes.length > 0;

  const noDataNode: Node = {
    id: 'no-data',
    type: 'custom',
    position: { x: 0, y: 0 },
    data: { label: 'No data found',
       isNoData: true , 
       isRoot: true,         
      },
  };

  const nodeTypes = useMemo(
    () => ({
      custom: (props: any) =>
        props.data.isNoData ? (
          <div>
            <td className="noData">
              <EmptyTable />
            </td>
          </div>
        ) : (
          <CustomNodeComponent {...props} systemUserData={systemUserData} />
        ),
    }),
    [systemUserData]
  );

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
  };

  const onViewportChange = useCallback((viewport: { x: number; y: number; zoom: number }) => {
  }, []);

  useEffect(() => {
    if (layoutedNodes.length > 0 && rawNodes.length > 0) {
      const focusNode = () => {
        const node = layoutedNodes.find((n) => n.id === rawNodes[0].id);
        if (node) {
          const x = node.position.x + (node.measured?.width || NODE_WIDTH) / 2;
          const y = node.position.y + (node.measured?.height || NODE_HEIGHT) / 2;
          const zoom = 0.7;

          console.log('Focusing on node:', node.id, 'x:', x, 'y:', y, 'zoom:', zoom);
          setCenter(x, y, { zoom, duration: 1000 });

          setTimeout(() => {
            const currentViewport = getViewport();
            console.log('Current viewport after setCenter:', currentViewport);
            if (currentViewport.x === 0 && currentViewport.y === 0 && currentViewport.zoom === 1) {
              console.warn('setCenter failed, falling back to fitView');
              fitView({ padding: 0.2, maxZoom: 0.7, duration: 1000 });
              setTimeout(() => {
                console.log('Current viewport after fitView:', getViewport());
              }, 1100);
            }
          }, 1100);
        } else {
          console.warn('First node not found in layoutedNodes, using fitView');
          setTimeout(() => {
            fitView({ padding: 0.2, maxZoom: 0.7, duration: 1000 });
            console.log('Current viewport after fitView:', getViewport());
          }, 1100);
        }
      };

      const timer = setTimeout(focusNode, 500);
      return () => clearTimeout(timer);
    }
  }, [layoutedNodes, rawNodes, setCenter, fitView, getViewport]);

  useEffect(() => {
    if ((departmentId || designationId) && layoutedNodes.length > 0) {
      const targetNode = layoutedNodes.find(n => n.id === (departmentId || designationId));
      if (targetNode) {
        handleViewDetails(targetNode.data);
      } else {
        // console.warn('No node found for paramId:', paramId);
      }
    }
  }, [departmentId, designationId, layoutedNodes]);

  useEffect(() => {
    if (isDrawerOpen) {
      lockScroll();
      return () => {
        unlockScroll();
      };
    }
  }, [isDrawerOpen]);



  useEffect(()=>{
    const getReportingToData = async () => {
    
      try {
        let systemUserPayload = {
          searchText: "",
          page: 1,
          size: 30,
        };
        const response = await getSystemUser(systemUserPayload);
        const res = response.data;
        if (res.rcode === 200 && response?.data?.rdata) {
          setSystemUserData(response.data.rdata)
        } 
      } catch (error) {
        console.log(error);
      }
    };
    getReportingToData()
  },[])



  return (
    <div className="canvas-wrapper">
      <header className="header">
        <div className="header-title-container">
          <img src={LineEdge} alt="chart icon" />
          <div className="header-text">
            <h1 className="header-title">Departments & Designations</h1>
            <p className="header-subtitle">
              Total: {totalDepartments} Department{totalDepartments !== 1 ? 's' : ''} | {totalDesignations} Designation{totalDesignations !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <div className="header-actions">
          <div className="search-filter-container">
            <SearchBar
              placeholder="Search"
              onChange={handleSearchChange}
              searchValue={searchValue}
            />
          </div>
          <div className="header-actions-right">
            <Button variant="secondary" className="download-file-btn">
              Download <img src={Download} />
            </Button>
            <PopoverMenu
              trigger={
                <Button variant="primary" className="add-new-node-btn">
                  Add New <img src={AddCircular} height={28} />
                </Button>
              }
              activeOption={''}
              position="left"
              border={true}
              coloredBg={true}
              key={'add-new-popover'}
            >
              <div onClick={() => navigate(ROUTES.CREATE_DEPARTMENT)} className="add-node-link">
                Add Department
              </div>
              <div onClick={() => navigate(ROUTES.CREATE_DESIGNATION)} className="add-node-link">
                Add Designation
              </div>
            </PopoverMenu>
          </div>
        </div>
      </header>

      <div className="canvas-container">
        <ReactFlowProvider>
          {graphReady && (
            <ReactFlow
              nodes={layoutedNodes}
              edges={edges}
              minZoom={0.1}
              maxZoom={5}
              onConnect={onConnect}
              nodeTypes={nodeTypes}
              defaultEdgeOptions={{
                type: 'smoothstep',
                markerEnd: {
                  type: MarkerType.Arrow,
                  color: '#7859ED',
                  width: 14,
                  height: 14,
                  strokeWidth: 1,
                },
                style: { strokeWidth: 2, stroke: '#7859ED' },
              }}
              onNodeClick={handlePopoverMenuClose}
              onPaneClick={handlePopoverMenuClose}
              onViewportChange={onViewportChange}
            >
              <Controls />
              <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
            </ReactFlow>
          )}
          {!graphReady && (
            <ReactFlow
              nodes={[noDataNode]}
              edges={[]}
              maxZoom={0.7}
              onConnect={onConnect}
              nodeTypes={nodeTypes}
              fitView={true}
              defaultEdgeOptions={{
                type: 'smoothstep',
                markerEnd: {
                  type: MarkerType.Arrow,
                  color: '#7859ED',
                  width: 14,
                  height: 14,
                  strokeWidth: 1,
                },
                style: { strokeWidth: 2, stroke: '#7859ED' },
              }}
            >
              <Controls />
              <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
            </ReactFlow>
          )}
        </ReactFlowProvider>
      </div>

      <DetailsDrawer isOpen={isDrawerOpen} onClose={closeDrawer} nodeData={selectedNode} />
      <FiltersDrawer isOpen={isFilterDrawerOpen} onClose={closeFilters} />
    </div>
  );
};

export default DepartmentSetup;
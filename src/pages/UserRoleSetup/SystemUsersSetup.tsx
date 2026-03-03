import  { useCallback, useEffect, useState } from 'react';
import {
  ReactFlow,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  MarkerType,
  BackgroundVariant,
  Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import styles from './SystemUsersSetup.module.css';
import SearchBar from '../../shared/components/Inputs/SearchBar/SearchBar';
import SelectInput from '../../shared/components/Inputs/SelectInput/SelectInput';
import Button from '../../shared/components/Buttons/Button';
import { AddCircular, Download, Filter, LineEdge } from '../../shared/utilities/assets/shared.assets';
import DetailsDrawer from '../DepartmentSetup/components/DetailsDrawer/DetailsDrawer';
import FiltersDrawer from '../DepartmentSetup/FiltersDrawer/FiltersDrawer';
import RoleNode from './components/RoleNode/RoleNode'
import {useNavigate} from "react-router-dom";
import { handlePopoverMenuClose } from '../../shared/utilities/functions/popoverMenuClose';

interface RoleNodeData {
  type: 'group' | 'menu' | 'submenu' | 'role' | 'user';
  children: string[];
  id?: string;
  groupName?: string;
  menuName?: string;
  subMenuName?: string;
  roleName?: string;
  groupCode?: string;
  childCount?: number;
  users?: { username: string; userId: number }[];
  onViewDetails?: (data: RoleNodeData) => void;
  // Add these for user nodes
  username?: string;
  userId?: number;
}

interface RoleNode extends Node {
  data: RoleNodeData;
}

const SystemUsersSetup = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState<RoleNode>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<RoleNodeData | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [totalGroups, setTotalGroups] = useState(0);
  const [totalMenus, setTotalMenus] = useState(0);
  const [totalSubMenus, setTotalSubMenus] = useState(0);
  const [totalRoles, setTotalRoles] = useState(0);

  const data = {
   rdata: [
  {
    "groupId": 1,
    "groupName": "Customer Management",
    "groupCode": "CUST_MGMT",
    "menuDtoList": [
      {
        "menuId": 11,
        "menuName": "Customer Setup",
        "subMenus": [
          {
            "subMenuId": 111,
            "subMenuName": "Create Customer",
            "roles": [
              {
                "roleId": 1111,
                "roleName": "View",
                "users": [
                  { "username": "rahul", "userId": 1 },
                  { "username": "priya", "userId": 2 }
                ]
              },
              {
                "roleId": 1112,
                "roleName": "Edit",
                "users": [
                  { "username": "rahul", "userId": 1 }
                ]
              },
              {
                "roleId": 1113,
                "roleName": "Delete",
                "users": []
              }
            ]
          },
          {
            "subMenuId": 112,
            "subMenuName": "Update Customer",
            "roles": [
              {
                "roleId": 1121,
                "roleName": "View",
                "users": []
              },
              {
                "roleId": 1122,
                "roleName": "Edit",
                "users": []
              }
            ]
          }
        ]
      }
    ]
  }
]

  };

useEffect(() => {
  const initialNodes: RoleNode[] = [];
  const nodeMap = new Map<string, RoleNode>();

  data.rdata.forEach(group => {
    const groupNode: RoleNode = {
      id: `group-${group.groupId}`,
      type: 'custom',
      data: {
        type: 'group',
        groupName: group.groupName,
        groupCode: group.groupCode,
        children: group.menuDtoList.map(menu => `menu-${menu.menuId}`),
      },
      position: { x: 0, y: 0 },
    };
    initialNodes.push(groupNode);
    nodeMap.set(groupNode.id, groupNode);

    group.menuDtoList.forEach(menu => {
      const menuNode: RoleNode = {
        id: `menu-${menu.menuId}`,
        type: 'custom',
        data: {
          type: 'menu',
          menuName: menu.menuName,
          children: menu.subMenus.map(sub => `submenu-${sub.subMenuId}`),
        },
        position: { x: 0, y: 0 },
      };
      initialNodes.push(menuNode);
      nodeMap.set(menuNode.id, menuNode);

      menu.subMenus.forEach(subMenu => {
        const subMenuNode: RoleNode = {
          id: `submenu-${subMenu.subMenuId}`,
          type: 'custom',
          data: {
            type: 'submenu',
            subMenuName: subMenu.subMenuName,
            children: subMenu.roles.map(role => `role-${role.roleId}`),
          },
          position: { x: 0, y: 0 },
        };
        initialNodes.push(subMenuNode);
        nodeMap.set(subMenuNode.id, subMenuNode);

        subMenu.roles.forEach(role => {
          const userNodeIds = role.users.map(user => `user-${user.userId}-${role.roleId}`);
          const roleNode: RoleNode = {
            id: `role-${role.roleId}`,
            type: 'custom',
            data: {
              type: 'role',
              roleName: role.roleName,
              children: userNodeIds, // Add user node IDs as children
              users: role.users,
            },
            position: { x: 0, y: 0 },
          };
          initialNodes.push(roleNode);
          nodeMap.set(roleNode.id, roleNode);
console.log(role.users);
          // Create user nodes
          role.users.forEach(user => {
            const userNode: RoleNode = {
              id: `user-${user.userId}-${role.roleId}`, // Unique ID for user under this role
              type: 'custom',
              data: {
                type: 'user',
                username: user.username,
                userId: user.userId,
                children: [], // Users have no children
              },
              position: { x: 0, y: 0 },
            };
            initialNodes.push(userNode);
            nodeMap.set(userNode.id, userNode);
          });
        });
      });
    });
  });

  setNodes(initialNodes);
}, [setNodes]);;

  const calculateTreeLayout = useCallback((nodes: Node[]) => {
    const nodeWidth = 280;
    const baseSpacing = 100;
    const nodeHeight = 200;
    const rootY = 100;

    const parentChildMap = new Map<string, string[]>();
    const childParentMap = new Map<string, string>();
    const nodeDepths = new Map<string, number>();
    const subtreeWidths = new Map<string, number>();
    const positions = new Map<string, { x: number; y: number }>();

    nodes.forEach((node: Node) => {
      if (node.data.children && Array.isArray(node.data.children)) {
        parentChildMap.set(node.id, node.data.children);
        node.data.children.forEach((childId: string) => {
          childParentMap.set(childId, node.id);
        });
      }
    });

    const calculateDepth = (nodeId: string): number => {
      if (nodeDepths.has(nodeId)) return nodeDepths.get(nodeId)!;
      const parentId = childParentMap.get(nodeId);
      const depth: number = parentId ? calculateDepth(parentId) + 1 : 0;
      nodeDepths.set(nodeId, depth);
      return depth;
    };

    nodes.forEach((node: Node) => calculateDepth(node.id));

    const calculateSubtreeWidth = (nodeId: string): number => {
      if (subtreeWidths.has(nodeId)) return subtreeWidths.get(nodeId)!;
      const children = parentChildMap.get(nodeId) || [];
      const depth = nodeDepths.get(nodeId) || 0;
      const depthSpacing = baseSpacing * (1 + depth * 0.8);
      const levelSpacing = nodeWidth + depthSpacing*0.5;

      if (children.length === 0) {
        subtreeWidths.set(nodeId, levelSpacing);
        return levelSpacing;
      }

      const childWidths = children.map(childId => calculateSubtreeWidth(childId));
      const totalChildWidth = childWidths.reduce((sum, width) => sum + width, 0);
      const subtreeWidth = Math.max(levelSpacing, totalChildWidth);
      subtreeWidths.set(nodeId, subtreeWidth);
      return subtreeWidth;
    };

    nodes.forEach((node: Node) => calculateSubtreeWidth(node.id));

    const positionNode = (nodeId: string, centerX: number, y: number) => {
      positions.set(nodeId, { x: centerX, y });
      const children = parentChildMap.get(nodeId) || [];
      if (children.length === 0) return;

      const childWidths = children.map(childId => subtreeWidths.get(childId) || (nodeWidth + baseSpacing));
      const totalChildWidth = childWidths.reduce((sum, width) => sum + width, 0);
      let currentX = centerX - totalChildWidth / 2;

      children.forEach((childId, index) => {
        const childWidth = childWidths[index];
        const childCenterX = currentX + childWidth / 2;
        positionNode(childId, childCenterX, y + nodeHeight);
        currentX += childWidth;
      });
    };

    const rootNodes = nodes.filter((node: Node) => !childParentMap.has(node.id));
    if (rootNodes.length === 0) return new Map();

    const rootWidths = rootNodes.map(node => subtreeWidths.get(node.id) || (nodeWidth + baseSpacing));
    const totalRootWidth = rootWidths.reduce((sum, width) => sum + width, 0);
    let currentX = -totalRootWidth / 2;

    rootNodes.forEach((rootNode, index) => {
      const rootWidth = rootWidths[index];
      const rootCenterX = currentX + rootWidth / 2;
      positionNode(rootNode.id, rootCenterX, rootY);
      currentX += rootWidth;
    });

    return positions;
  }, []);

  const calculateCounts = useCallback((nodes: Node[]) => {
    let groupCount = 0;
    let menuCount = 0;
    let subMenuCount = 0;
    let roleCount = 0;
    const nodeChildCountMap = new Map<string, number>();

    const countChildren = (node: Node) => {
      let count = 0;
      if (node.data.type === 'role') {
        roleCount++;
        return 0;
      } else if (node.data.type === 'submenu') {
        subMenuCount++;
        count = node.data.children?.length || 0;
      } else if (node.data.type === 'menu') {
        menuCount++;
        count = node.data.children?.length || 0;
      } else if (node.data.type === 'group') {
        groupCount++;
        count = node.data.children?.length || 0;
      }

      if (node.data.children && Array.isArray(node.data.children)) {
        node.data.children.forEach(childId => {
          const childNode = nodes.find(n => n.id === childId);
          if (childNode) {
            count += countChildren(childNode);
          }
        });
      }
      nodeChildCountMap.set(node.id, count);
      return count;
    };

    nodes.forEach(node => {
      if (!nodes.some(n => n.data.children && n.data.children.includes(node.id))) {
        countChildren(node);
      }
    });

    setTotalGroups(groupCount);
    setTotalMenus(menuCount);
    setTotalSubMenus(subMenuCount);
    setTotalRoles(roleCount);
    return nodeChildCountMap;
  }, []);

  const rebuildEdges = useCallback(() => {
    const positions = calculateTreeLayout(nodes);
    const nodesWithPositions = nodes.map((node) => ({
      ...node,
      position: positions.get(node.id) || node.position,
    }));

    if (JSON.stringify(nodesWithPositions) !== JSON.stringify(nodes)) {
      setNodes(nodesWithPositions);
    }

    const newEdges = [];
    nodesWithPositions.forEach((node) => {
      if (node.data.children && Array.isArray(node.data.children)) {
        node.data.children.forEach((childId) => {
          const childNode = nodesWithPositions.find((n) => n.id === childId);
          if (childNode) {
            const edgeId = `e${node.id}-${childId}`;
            if (!newEdges.find((e) => e.id === edgeId)) {
              const edge = {
                id: edgeId,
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
                style: { strokeWidth: 2, stroke: '#7859ED' },
              };
              newEdges.push(edge);
            }
          }
        });
      }
    });
    setEdges(newEdges);
  }, [nodes, calculateTreeLayout, setNodes]);

  useEffect(() => {
    if (nodes.length > 0) {
      rebuildEdges();
    }
  }, [nodes, rebuildEdges]);

  useEffect(() => {
    if (nodes.length > 0) {
      const positions = calculateTreeLayout(nodes);
      const nodesWithPositions = nodes.map((node) => ({
        ...node,
        position: positions.get(node.id) || node.position,
      }));

      const positionsChanged = nodesWithPositions.some(
        (node, index) =>
          node.position.x !== nodes[index].position.x || node.position.y !== nodes[index].position.y
      );

      if (positionsChanged) {
        setNodes(nodesWithPositions);
      }
    }
  }, [nodes, calculateTreeLayout, setNodes]);

  useEffect(() => {
    if (nodes.length > 0) {
      const nodeChildCountMap = calculateCounts(nodes);
      setNodes(currentNodes => currentNodes.map(node => ({
        ...node,
        data: {
          ...node.data,
          childCount: nodeChildCountMap.get(node.id) || 0
        }
      })));
    }
  }, [nodes.length, calculateCounts, setNodes]);

  const handleViewDetails = (nodeData: RoleNodeData) => {
    const parentNode = nodes.find((n: Node) => n.data.children?.includes(nodeData.id));
    const childNames = nodeData.children ? nodeData.children.map((childId: string) => {
      const childNode = nodes.find((n: Node) => n.id === childId);
      return childNode?.data?.groupName || childNode?.data?.menuName || childNode?.data?.subMenuName || childNode?.data?.roleName || 'Unknown';
    }) : [];
    const enrichedNodeData = {
      ...nodeData,
      parentName: parentNode?.data?.groupName || parentNode?.data?.menuName || parentNode?.data?.subMenuName || 'None',
      childNames,
      users: nodeData.users || []
    };
    setIsDrawerOpen(true);
    setSelectedNode(enrichedNodeData);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedNode(null);
  };

  const closeFilters = () => {
    setIsFilterDrawerOpen(false);
  };
  const  navigate = useNavigate();

  return (
    <div className={styles.canvasWrapper}>
      <header className={styles.header}>
        <div className={styles.headerTitleContainer}>
          <img src={LineEdge} alt="chart icon" />
          <div className={styles.headerText}>
            <h1 className={styles.headerTitle}>System Users</h1>
            <p className={styles.headerSubtitle}>
              Total: {totalGroups} Group{totalGroups !== 1 ? 's' : ''} | 
              {totalMenus} Menu{totalMenus !== 1 ? 's' : ''} | 
              {totalSubMenus} Sub-Menu{totalSubMenus !== 1 ? 's' : ''} | 
              {totalRoles} Role{totalRoles !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <div className={styles.headerActions}>
          <div className={styles.searchFilterContainer}>
            <SearchBar placeholder="Search" onChange={() => {}} searchValue="" />
            <button className={styles.filterBtn} onClick={() => setIsFilterDrawerOpen(true)}>
              <img src={Filter} alt="Filter Icon" />
            </button>
          </div>
          <div className={styles.headerActionsRight}>
            <SelectInput
              placeholder="All users"
              options={[
                { value: 'active', label: 'Active Users' },
                { value: 'inactive', label: 'Inactive Users' },
                
              ]}
              onChange={() => {}}
              value={''}
            />
            <Button variant="secondary" className={styles.downloadFileBtn}>
              Download <img src={Download} />
            </Button>
             <Button variant="primary" className={styles.addNewNodeBtn} onClick={()=>{
               navigate('/dashboard-system-users/system-users/create-user', {
                 state: {
                   systemUserData: {},
                   systemUserId: null,
                 },
               });
             }}>
                  Create New User <img src={AddCircular} height={28} />
                </Button>
         
          </div>
        </div>
      </header>
      <div className={styles.canvasContainer}>
      
          <ReactFlow
            nodes={nodes.map((node) => ({
              ...node,
              data: { 
                ...node.data,
                id: node.id,
                onViewDetails: handleViewDetails 
              },
            }))}
            edges={edges}
            maxZoom={0.7}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={{ custom: RoleNode }}
            fitView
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
          >
            <Controls />
            <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
          </ReactFlow>

      </div>
      <DetailsDrawer isOpen={isDrawerOpen} onClose={closeDrawer} nodeData={selectedNode} />
      <FiltersDrawer isOpen={isFilterDrawerOpen} onClose={closeFilters} />
    </div>
  );
};

export default SystemUsersSetup;
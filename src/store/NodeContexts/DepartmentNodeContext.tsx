import React, { createContext, useContext, useCallback, useState, useEffect } from 'react';
import { Node, Edge } from '@xyflow/react';
import { useLocation } from 'react-router-dom';
import { OPTION_TO_OPTION_MAP } from '../../shared/utilities/constants/shared.constant';
import { getAllDepartmentAndDesignation } from '../../shared/utilities/services/shared.service';
import { NodeOption } from '../../shared/utilities/types/nodeOptions';
import { departmentloadTree, saveTree } from '../../utils/departmentLoadTree';


// interface DepartmentNodeData {
//   type: 'department' | 'designation';
//   children: string[];
//   departmentTitle?: string;
//   departmentCode?: string;
//   designationName?: string;
//   designationCode?: string;
//   contactDetails?: {
//     contactPersonName?: string;
//     emailAddress?: string;
//     contactNumber?: {
//       countryCode?: string;
//       number?: string;
//     };
//   };
//   reportingTo?: string;
//   [key: string]: any;
// }

export interface DepartmentNodeData {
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
  [key: string]: any;
}

interface DepartmentNode extends Node {
  data: DepartmentNodeData;
}

interface Option {
  value: string;
  label: string;
}

interface NodeContextType {
  nodes: DepartmentNode[];
  addNode: (type: 'department' | 'designation', data: any) => void;
  getOptions: () => Option[];
  updateNode: (id: string, data: any) => void;
}

const NodeContext = createContext<NodeContextType | undefined>(undefined);

export const NodeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  console.log( "first render")
const [nodes, setNodes] = useState<DepartmentNode[]>([]);
const [edges, setEdges] = useState<any[]>([]);
const location = useLocation();
  // Fetch API data on mount
  useEffect(() => {
    const allowedPaths = [
      "/department-setup"
    ];

    if (!allowedPaths.includes(location.pathname)) return;

    const fetchData = async () => {
      try {
        const response = await getAllDepartmentAndDesignation();
        const res: any = response.data;
        const { nodes, edges } = departmentloadTree(res);
        if (nodes && edges) {
          setNodes(nodes);
          setEdges(edges);
        }
      } catch (error) {
        console.error("Failed to fetch API data:", error);
      }
    };

    fetchData();
  }, [location.pathname]);
  



  // Helper function to calculate tree layout positions
  const calculateTreeLayout = useCallback((nodes: DepartmentNode[]) => {
    const nodeWidth = 280;
    const baseSpacing = 80;
    const nodeHeight = 310;
    const rootY = 100;

    const parentChildMap = new Map<string, string[]>();
    const childParentMap = new Map<string, string>();
    const nodeDepths = new Map<string, number>();
    const subtreeWidths = new Map<string, number>();
    const positions = new Map<string, { x: number; y: number }>();

    nodes.forEach(node => {
      if (node.data.children && Array.isArray(node.data.children)) {
        parentChildMap.set(node.id, node.data.children);
        node.data.children.forEach(childId => {
          childParentMap.set(childId, node.id);
        });
      }
    });

    const calculateDepth = (nodeId: string): number => {
      if (nodeDepths.has(nodeId)) return nodeDepths.get(nodeId)!;
      const parentId = childParentMap.get(nodeId);
      const depth = parentId ? calculateDepth(parentId) + 1 : 0;
      nodeDepths.set(nodeId, depth);
      return depth;
    };

    nodes.forEach(node => calculateDepth(node.id));

    const calculateSubtreeWidth = (nodeId: string): number => {
      if (subtreeWidths.has(nodeId)) return subtreeWidths.get(nodeId)!;
      const children = parentChildMap.get(nodeId) || [];
      const depth = nodeDepths.get(nodeId) || 0;
      const depthSpacing = baseSpacing + depth;
      const levelSpacing = nodeWidth + depthSpacing;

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

    nodes.forEach(node => calculateSubtreeWidth(node.id));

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

    const rootNodes = nodes.filter(node => !childParentMap.has(node.id));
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

  const rebuildEdges = useCallback(() => {
    const positions = calculateTreeLayout(nodes);
    const nodesWithPositions = nodes.map(node => ({
      ...node,
      position: positions.get(node.id) || node.position
    }));
  
    const newEdges: Edge[] = [];
    nodesWithPositions.forEach(node => {
      const nodeOptions = OPTION_TO_OPTION_MAP[node.data.type] || [];
      if (node.data.children && Array.isArray(node.data.children)) {
        node.data.children.forEach((childId: string) => {
          const childNode = nodesWithPositions.find(n => n.id === childId);
          if (childNode && nodeOptions.some((opt: NodeOption) => opt.label === childNode.data.type)) {
            const edgeId = `e${node.id}-${childId}`;
            if (!newEdges.find(e => e.id === edgeId)) {
              const edge: Edge = {
                id: edgeId,
                source: node.id,
                target: childId,
                sourceHandle: 'source',
                targetHandle: 'target',
                type: 'smoothstep',
                markerEnd: { type: 'arrowClosed', color: '#7859ED', width: 14, height: 14, strokeWidth: 1 },
                style: { strokeWidth: 2, stroke: '#7859ED' },
              };
              newEdges.push(edge);
            }
          }
        });
      }
    });
    setEdges(newEdges);
    saveTree({ nodes: nodesWithPositions, edges: newEdges });
  }, [nodes, calculateTreeLayout]);

  const addNode = useCallback((type: 'department' | 'designation', data: any) => {
    const newNode: DepartmentNode = {
      id: Date.now().toString(),
      type: 'custom',
      position: { x: 0, y: 0 },
      data: { ...data, type, children: [] },
    };

    let parentNode = null;
    if (data.parentId) {
      parentNode = nodes.find(n => n.id === data.parentId);
      if (!parentNode) {
        alert('Selected parent does not exist.');
        return;
      }
      const allowedTypes = OPTION_TO_OPTION_MAP[parentNode.data.type] || [];
      if (!allowedTypes.some((opt: NodeOption) => opt.label === type)) {
        alert(`A ${parentNode.data.type} cannot have a ${type} as a child.`);
        return;
      }
    }

    setNodes(prevNodes => {
      const updatedNodes = [...prevNodes, newNode];
      if (parentNode) {
        updatedNodes.forEach(n => {
          if (n.id === parentNode!.id) {
            const currentChildren = Array.isArray(n.data.children) ? n.data.children : [];
            n.data.children = [...currentChildren, newNode.id];
          }
        });
      }

   

      const positions = calculateTreeLayout(updatedNodes);
      const nodesWithPositions = updatedNodes.map(node => ({
        ...node,
        position: positions.get(node.id) || node.position
      }));

      const newEdges: Edge[] = [];
      nodesWithPositions.forEach(node => {
        const nodeOptions = OPTION_TO_OPTION_MAP[node.data.type] || [];
        if (node.data.children && Array.isArray(node.data.children)) {
          node.data.children.forEach((childId: string) => {
            const childNode = nodesWithPositions.find(n => n.id === childId);
            if (childNode && nodeOptions.some((opt: NodeOption) => opt.label === childNode.data.type)) {
              const edgeId = `e${node.id}-${childId}`;
              if (!newEdges.find(e => e.id === edgeId)) {
                const edge: Edge = {
                  id: edgeId,
                  source: node.id,
                  target: childId,
                  sourceHandle: 'source',
                  targetHandle: 'target',
                  type: 'smoothstep',
                  markerEnd: { type: 'arrowClosed', color: '#7859ED', width: 14, height: 14, strokeWidth: 1 },
                  style: { strokeWidth: 2, stroke: '#7859ED' },
                };
                newEdges.push(edge);
              }
            }
          });
        }
      });

      setEdges(newEdges);
      saveTree({ nodes: nodesWithPositions, edges: newEdges });
      return nodesWithPositions;
    });
  }, [nodes, calculateTreeLayout]);

  const getOptions = useCallback(() => nodes
    .filter(node => node.data && (node.data.departmentTitle || node.data.designationName))
    .map(node => ({
      value: node.id,
      label: node.data.type === 'department'
        ? (node.data.departmentTitle || 'Untitled Department')
        : (node.data.designationName || 'Untitled Designation'),
    })), [nodes]);

  const updateNode = useCallback((id: string, updatedData: Partial<DepartmentNodeData>) => {
    setNodes((prevNodes) => {
      const updatedNodes = prevNodes.map((node) =>
        node.id === id ? { ...node, data: { ...node.data, ...updatedData } } : node
      );
      // Update local storage with the updated nodes and edges
      saveTree({ nodes: updatedNodes, edges });
      console.log('Updated local storage with:', { nodes: updatedNodes, edges });
      console.log('Current local storage content:', localStorage.getItem('orgTree'));
      rebuildEdges();
      return updatedNodes;
    });
  }, [edges, rebuildEdges]);

  return (
    <NodeContext.Provider value={{ nodes, addNode, getOptions, updateNode }}>
      {children}
    </NodeContext.Provider>
  );
};

export const useNodeContext = () => {
  const context = useContext(NodeContext);
  if (!context) {
    throw new Error('useNodeContext must be used within a NodeProvider');
  }
  return context;
};
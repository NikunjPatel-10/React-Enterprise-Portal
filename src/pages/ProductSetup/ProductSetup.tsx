import  { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ReactFlow,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  MarkerType,
  BackgroundVariant,
  Node,
  ReactFlowProvider,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import styles from "./ProductSetup.module.css";
import SearchBar from "../../shared/components/Inputs/SearchBar/SearchBar";
import SelectInput from "../../shared/components/Inputs/SelectInput/SelectInput";
import Button from "../../shared/components/Buttons/Button";
import PopoverMenu from "../../shared/components/Popover/Popover";
import {
  AddCircular,
  Download,
  Filter,
  LineEdge,
} from "../../shared/utilities/assets/shared.assets";
import DetailsDrawer from "../DepartmentSetup/components/DetailsDrawer/DetailsDrawer";
import FiltersDrawer from "../DepartmentSetup/FiltersDrawer/FiltersDrawer";
import ProductSetupNode from "./component/ProductSetupNode/ProductSetupNode";
import { handlePopoverMenuClose } from "../../shared/utilities/functions/popoverMenuClose";

interface ProductNodeData {
  type: "category" | "subcategory" | "product";
  children: string[];
  id?: string;
  categoryName?: string;
  subCategoryName?: string;
  productName?: string;
  categoryId?: string;
  stockEffect?: boolean;
    productId?: string;
    prodcutImage?: string;
  childCount?: number;
  onViewDetails?: (data: ProductNodeData) => void;
}

interface ProductNode extends Node {
  data: ProductNodeData;
}

const categoryData = [
  {
    categoryId: "cat001",
    categoryName: "Home & Kitchen",
    subCategory: [
      {
        subCategoryId: "sub001",
        subCategoryName: "Cookware",
        products: [
          { id: "prod001", name: "Non-Stick Frying Pan", image: "", stockEffect: true },
          { id: "prod002", name: "Steel Saucepan", image: "", stockEffect: false },
        ],
      },
      {
        subCategoryId: "sub002",
        subCategoryName: "Storage Containers",
        products: [
          { id: "prod003", name: "Airtight Jar Set", image: "", stockEffect: true },
          { id: "prod004", name: "Plastic Lunch Box", image: "", stockEffect: false },
        ],
      },
    ],
  },
  {
    categoryId: "cat002",
    categoryName: "Electronics",
    subCategory: [
      {
        subCategoryId: "sub003",
        subCategoryName: "Mobile Accessories",
        products: [
          { id: "prod005", name: "USB Type-C Cable", image: "", stockEffect: true },
          { id: "prod006", name: "Wireless Earbuds", image: "", stockEffect: false },
        ],
      },
      {
        subCategoryId: "sub004",
        subCategoryName: "Laptops",
        products: [
          { id: "prod007", name: "Gaming Laptop 15\"", image: "", stockEffect: true },
          { id: "prod008", name: "Business Ultrabook", image: "", stockEffect: true },
        ],
      },
    ],
  },
  {
    categoryId: "cat003",
    categoryName: "Clothing",
    subCategory: [
      {
        subCategoryId: "sub005",
        subCategoryName: "Men's Wear",
        products: [
          { id: "prod009", name: "Casual Shirt", image: "", stockEffect: true },
          { id: "prod010", name: "Denim Jeans", image: "", stockEffect: false },
        ],
      },
      {
        subCategoryId: "sub006",
        subCategoryName: "Women's Wear",
        products: [
          { id: "prod011", name: "Floral Dress", image: "", stockEffect: true },
          { id: "prod012", name: "Silk Saree", image: "", stockEffect: false },
        ],
      },
    ],
  },
  {
    categoryId: "cat004",
    categoryName: "Stationery",
    subCategory: [
      {
        subCategoryId: "sub007",
        subCategoryName: "Writing Instruments",
        products: [
          { id: "prod013", name: "Gel Pen", image: "", stockEffect: true },
          { id: "prod014", name: "Mechanical Pencil", image: "", stockEffect: false },
        ],
      },
      {
        subCategoryId: "sub008",
        subCategoryName: "Notebooks",
        products: [
          { id: "prod015", name: "A4 Spiral Notebook", image: "", stockEffect: true },
          { id: "prod016", name: "Pocket Diary", image: "", stockEffect: false },
        ],
      },
    ],
  },
];

const ProductSetup = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<ProductNodeData | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [totalCategories, setTotalCategories] = useState(0);
  const [totalSubCategories, setTotalSubCategories] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);

  useEffect(() => {
    const initialNodes: ProductNode[] = [];
    const nodeMap = new Map<string, ProductNode>();

    categoryData.forEach((category) => {
      const categoryNode: ProductNode = {
        id: `category-${category.categoryId}`,
        type: "custom",
        data: {
          type: "category",
          categoryName: category.categoryName,
          categoryId: category.categoryId,
          children: category.subCategory.map((sub) => `subcategory-${sub.subCategoryId}`),
        },
        position: { x: 0, y: 0 },
      };
      initialNodes.push(categoryNode);
      nodeMap.set(categoryNode.id, categoryNode);

      category.subCategory.forEach((subCategory) => {
        const subCategoryNode: ProductNode = {
          id: `subcategory-${subCategory.subCategoryId}`,
          type: "custom",
          data: {
            type: "subcategory",
            subCategoryName: subCategory.subCategoryName,
            children: subCategory.products.map((product) => `product-${product.id}`),
          },
          position: { x: 0, y: 0 },
        };
        initialNodes.push(subCategoryNode);
        nodeMap.set(subCategoryNode.id, subCategoryNode);

        subCategory.products.forEach((product) => {
          const productNode: ProductNode = {
            id: `product-${product.id}`,
            type: "custom",
            data: {
              type: "product",
              productName: product.name,
              productId: product.id,
              prodcutImage: product.image,
              stockEffect: product.stockEffect,
              children: [],
            },
            position: { x: 0, y: 0 },
          };
          initialNodes.push(productNode);
          nodeMap.set(productNode.id, productNode);
        });
      });
    });

    setNodes(initialNodes);
  }, [setNodes]);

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
      const levelSpacing = nodeWidth + depthSpacing * 0.5;

      if (children.length === 0) {
        subtreeWidths.set(nodeId, levelSpacing);
        return levelSpacing;
      }

      const childWidths = children.map((childId) => calculateSubtreeWidth(childId));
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

      const childWidths = children.map((childId) => subtreeWidths.get(childId) || nodeWidth + baseSpacing);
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

    const rootWidths = rootNodes.map((node) => subtreeWidths.get(node.id) || nodeWidth + baseSpacing);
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
    let categoryCount = 0;
    let subCategoryCount = 0;
    let productCount = 0;
    const nodeChildCountMap = new Map<string, number>();

    const countChildren = (node: Node) => {
      let count = 0;
      if (node.data.type === "product") {
        productCount++;
        return 0;
      } else if (node.data.type === "subcategory") {
        subCategoryCount++;
        count = node.data.children?.length || 0;
      } else if (node.data.type === "category") {
        categoryCount++;
        count = node.data.children?.length || 0;
      }

      if (node.data.children && Array.isArray(node.data.children)) {
        node.data.children.forEach((childId) => {
          const childNode = nodes.find((n) => n.id === childId);
          if (childNode) {
            count += countChildren(childNode);
          }
        });
      }
      nodeChildCountMap.set(node.id, count);
      return count;
    };

    nodes.forEach((node) => {
      if (!nodes.some((n) => n.data.children && n.data.children.includes(node.id))) {
        countChildren(node);
      }
    });

    setTotalCategories(categoryCount);
    setTotalSubCategories(subCategoryCount);
    setTotalProducts(productCount);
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
                sourceHandle: "source",
                targetHandle: "target",
                type: "smoothstep",
                markerEnd: {
                  type: MarkerType.Arrow,
                  color: "#7859ED",
                  width: 14,
                  height: 14,
                  strokeWidth: 1,
                },
                style: { strokeWidth: 2, stroke: "#7859ED" },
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
          node.position.x !== nodes[index].position.x ||
          node.position.y !== nodes[index].position.y
      );

      if (positionsChanged) {
        setNodes(nodesWithPositions);
      }
    }
  }, [nodes, calculateTreeLayout, setNodes]);

  useEffect(() => {
    if (nodes.length > 0) {
      const nodeChildCountMap = calculateCounts(nodes);
      setNodes((currentNodes) =>
        currentNodes.map((node) => ({
          ...node,
          data: {
            ...node.data,
            childCount: nodeChildCountMap.get(node.id) || 0,
          },
        }))
      );
    }
  }, [nodes.length, calculateCounts, setNodes]);

  const handleViewDetails = (nodeData: ProductNodeData) => {
    const parentNode = nodes.find((n: Node) => n.id === nodeData.parentId);
    const childNames = nodeData.children
      ? nodeData.children.map((childId: string) => {
          const childNode = nodes.find((n: Node) => n.id === childId);
          return (
            childNode?.data?.categoryName ||
            childNode?.data?.subCategoryName ||
            childNode?.data?.productName ||
            "Unknown"
          );
        })
      : [];
    const enrichedNodeData = {
      ...nodeData,
      parentName:
        parentNode?.data?.categoryName ||
        parentNode?.data?.subCategoryName ||
        "None",
      childNames,
    };
    setSelectedNode(enrichedNodeData);
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedNode(null);
  };

  const closeFilters = () => {
    setIsFilterDrawerOpen(false);
  };

  return (
    <div className={styles.productSetupWrapper}>
      <header className={styles.header}>
        <div className={styles.headerTitleContainer}>
          <img src={LineEdge} alt="chart icon" />
          <div className={styles.headerText}>
            <h1 className={styles.headerTitle}>Product Categories</h1>
            <p className={styles.headerSubtitle}>
              Total: {totalCategories} Categor{totalCategories !== 1 ? "ies" : "y"} |{" "}
              {totalSubCategories} Sub-Categor{totalSubCategories !== 1 ? "ies" : "y"} |{" "}
              {totalProducts} Product{totalProducts !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
        <div className={styles.headerActions}>
          <div className={styles.searchFilterContainer}>
            <SearchBar placeholder="Search" onChange={() => {}} searchValue="" />
            <button
              className={styles.filterBtn}
              onClick={() => setIsFilterDrawerOpen(true)}
            >
              <img src={Filter} alt="Filter Icon" />
            </button>
          </div>
          <div className={styles.headerActionsRight}>
            <SelectInput
              placeholder="All Category"
              options={[
            
                { value: "active", label: "Active Categories" },
                { value: "inactive", label: "Inactive Categories" },
              ]}
              onChange={() => {}}
              value={""}
            />
             <SelectInput
              placeholder="All SubCategory"
              options={[
              
                { value: "active", label: "Active SubCategories" },
                { value: "inactive", label: "Inactive SubCategories" },
              ]}
              onChange={() => {}}
              value={""}
            />
            <Button variant="secondary" className={styles.downloadFileBtn}>
              Download <img src={Download} />
            </Button>
            <PopoverMenu
              trigger={
                <Button variant="primary" className={styles.addNewNodeBtn}>
                  Add New Product <img src={AddCircular} height={28} />
                </Button>
              }
              activeOption={""}
              position="left"
              border={true}
              coloredBg={true}
              key={"add-new-popover"}
              className={styles.popoverMenuContent}
            >
              <Link to="/create-product" className={styles.addNodeLink}>
                Create New Product
              </Link>
            </PopoverMenu>
          </div>
        </div>
      </header>
      <div className={styles.productSetupContainer}>
        <ReactFlowProvider>
          <ReactFlow
            nodes={nodes.map((node) => ({
              ...node,
              data: {
                ...node.data,
                id: node.id,
                onViewDetails: handleViewDetails,
              },
            }))}
            edges={edges}
            maxZoom={0.7}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={{ custom: ProductSetupNode }}
            fitView
            defaultEdgeOptions={{
              type: "smoothstep",
              markerEnd: {
                type: MarkerType.Arrow,
                color: "#7859ED",
                width: 14,
                height: 14,
                strokeWidth: 1,
              },
              style: { strokeWidth: 2, stroke: "#7859ED" },
            }}
                 onNodeClick={handlePopoverMenuClose}
                          onPaneClick={handlePopoverMenuClose}
          >
            <Controls />
            <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
          </ReactFlow>
        </ReactFlowProvider>
      </div>
      <DetailsDrawer isOpen={isDrawerOpen} onClose={closeDrawer} nodeData={selectedNode} />
      <FiltersDrawer isOpen={isFilterDrawerOpen} onClose={closeFilters} />
    </div>
  );
};

export default ProductSetup;
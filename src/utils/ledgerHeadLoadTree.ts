export const ledgerHeadloadTree = (data: any) => {
    console.log("data", data);
    try {
      // Validate backend response
      if (!data.rdata || !Array.isArray(data.rdata)) {
        throw new Error('Invalid backend response');
      }

      const ledgerHeadList = data?.rdata;
      console.log("ledgerHeadList",ledgerHeadList)

      // Map ledger heads to nodes
      const nodes = ledgerHeadList.map((ledger: any, index: number) => ({
        id: ledger.ledgerHeadId,
        type: 'custom',
        position: { x: 0, y: ledger.parentLedgerHeadId ? 410 : 100 },
        data: {
          ledgerHeadName: ledger.ledgerHeadName,
          ledgerHeadCode: ledger.ledgerHeadCode,
          accountNature: ledger.accountNature,
          category: ledger.category,
          isSystemAccount: ledger.isSystemAccountLedgerHead,
          sequence: ledger.sequence,
          parentId: ledger.parentLedgerHeadId || '',
          createdAt: ledger.createdAt,
            activeStatus:ledger.activeStatus,
          type: 'ledgerHead',
          children: [], // Populated later
        },
      }));

      // Build children arrays
      nodes.forEach((node) => {
        const children = nodes
          .filter((n) => n.data.parentId === node.id)
          .map((n) => n.id);
        node.data.children = children;
      });

      // Generate edges
      const edges = nodes
        .filter((node) => node.data.parentId)
        .map((node) => ({
          id: `e${node.data.parentId}-${node.id}`,
          source: node.data.parentId,
          target: node.id,
          sourceHandle: 'source',
          targetHandle: 'target',
          type: 'smoothstep',
          markerEnd: {
            type: 'arrowClosed',
            color: '#7859ED',
            width: 14,
            height: 14,
            strokeWidth: 1,
          },
          style: { strokeWidth: 2, stroke: '#7859ED' },
        }));

      console.log("nodes", nodes);
      console.log("edges", edges);
      return { nodes, edges };
    } catch (error) {
      console.error('Failed to process backend response:', error);
      return { nodes: [], edges: [] };
    }
};

export const saveTree = (tree: { nodes: any[]; edges: any[] }) => {
    try {
      localStorage.setItem("ledgerHeadTree", JSON.stringify(tree));
    } catch (error) {
      console.error("Failed to save ledgerHeadTree:", error);
    }
};
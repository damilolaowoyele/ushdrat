import React, { useEffect, useRef, useState } from 'react';
import { Button, Input, Menu, Modal, theme, Tooltip, Tree } from 'antd';
import type { DataNode, EventDataNode } from 'antd/es/tree';
import crudService from '../api/crud';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDatabase, faFile, faFolder, faHouse } from '@fortawesome/free-solid-svg-icons';
import { borderStyle } from '../styles/styles';
import { t } from 'i18next';

interface WorkspaceSidebarProps {
    addTab: (key: string, action: string, title: string) => void;

}

const WorkspaceSidebar: React.FC<WorkspaceSidebarProps> = ({ addTab }) => {

    const [treeNodes, setTreeNodes] = React.useState<DataNode[]>([]);
    const folderItemService = crudService<any>('api/v1/folder_items');
    const folderCategoryService = crudService<any>('api/v1/folder_categories');
    const [contextMenu, setContextMenu] = useState<{ x: number; y: number; node: EventDataNode<DataNode> | null } | null>(null);

    const [showAddDatabaseModal, setShowAddDatabaseModal] = useState(false);
    const [newDatabaseName, setNewDatabaseName] = useState('');

    // State for rename modal
    const [showRenameModal, setShowRenameModal] = useState(false);
    const [renameValue, setRenameValue] = useState('');
    const [renameNode, setRenameNode] = useState<EventDataNode<DataNode> | null>(null);

    const [expandedKeys, setExpandedKeys] = useState<string[]>(['0-0', '0-0-0']);

    // Update expandedKeys when treeNodes change
    useEffect(() => {
      setExpandedKeys(['0-0', '0-0-0']);
    }, [treeNodes]);
      // Function to handle renaming a folder
    const handleRenameFolder = async () => {
      if (!renameNode || !renameValue.trim()) return;
      // Extract folder id from key (e.g., "folder-123")
      const folderId = renameNode.key?.toString().replace('folder-c-', '');
      await folderCategoryService.update(folderId, { name: renameValue, id: folderId });
      setShowRenameModal(false);
      setRenameValue('');
      setRenameNode(null);
      fetchData();
    };


     // Function to handle adding a new database
    const handleAddDatabase = async () => {
      if (!newDatabaseName.trim()) return;
      // Call your API to create the database folder here
      // create a uuid
      const uuid = crypto.randomUUID();
      await folderCategoryService.create({ name: newDatabaseName, folder_type: 'dataset', uid: uuid });
      setShowAddDatabaseModal(false);
      setNewDatabaseName('');
      // Optionally refresh tree
      fetchData();
    };


    const treeRef = useRef<HTMLDivElement>(null);
      const {
            token: { borderRadiusLG },
    } = theme.useToken();
    
    function convertToDataNode(items: any[]): DataNode[] {
    return items.map((folder: any) => ({
          title:  (<Tooltip title={folder.title} ><span style={{
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  display: "inline-block",
                  maxWidth: 200, // adjust width as needed
                  verticalAlign: "middle",
                }}>
                    {folder.level === 1 ? (
                  <FontAwesomeIcon icon={faFolder} style={{ marginRight: 8 }} />
                ) : (
                  <FontAwesomeIcon icon={faFile} style={{ marginRight: 8 }} />
                )}
          {folder.title}
        </span>
        </Tooltip>),
        name: folder.title,
        key: `folder-${folder.key}`,
        children: Array.isArray(folder.children)
        ? folder.children.map((item: any) => ({
            // title: `${item.title}`,
             title: (
            <Tooltip title={item.title} >
            <span style={{
                // whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                display: "inline-block",
                maxWidth: 200, // adjust width as needed
                verticalAlign: "middle",
              }}>
                  {item.level === 1 ? (
                <FontAwesomeIcon icon={faFolder} style={{ marginRight: 8 }} />
              ) : (
                <FontAwesomeIcon icon={faFile} style={{ marginRight: 8 }} />
              )}
              {`${item.title}`}
            </span>
             </Tooltip>
          ),
          name: item.title,
            key: `dataset-${item.key}`,
            // icon: folder.level === 1 ? <FontAwesomeIcon icon={faDatabase} /> : <FontAwesomeIcon icon={faFolder} />,
            }))
        : [],
    }));
    }

      const fetchData = async () => {
        const response = await folderItemService.getAll();
        // response.items is your API array
        // setTreeNodes(response.items);
        const nodes = convertToDataNode(response.items);
        const treeData: DataNode[] = [
            {
                title: 'Warehouse',
                key: '0-0',

                icon: <FontAwesomeIcon icon={faHouse} />,
                children: [
                    {
                        title: 'Databases',
                        key: '0-0-0',
                        icon: <FontAwesomeIcon icon={faDatabase} />,
                        children: nodes,
                    },
                ],
            },
        ];
        setTreeNodes(treeData);
    };
    // Usage example in your fetchData:
    useEffect(() => {
      fetchData();
    }, []);


      // Hide context menu on click elsewhere
  useEffect(() => {
    const handleClick = () => setContextMenu(null);
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

   // Context menu options based on node
    const getMenuForNode = (node: EventDataNode<DataNode> | null) => {
      if (!node) return <Menu items={[]} />;
      if (node.key === '0-0') {
        // Warehouse node
        return (
          <Menu
            items={[
              {
                key: 'refresh',
                label: 'Refresh Warehouse',
                // onClick: () => alert('Refresh Warehouse'),
              },
            ]}
          />
        );
      } else if (node.key === '0-0-0') {
        // Databases node
        return (
          <Menu
            items={[
              {
                key: 'add',
                label: 'Add Database',
                onClick: () => setShowAddDatabaseModal(true),
              },
            ]}
          />
        );
      } else if (typeof node.key === 'string' && node.key.startsWith('folder') && node.key.startsWith('folder-c-')) {
        // Folder node
        return (
          <Menu
            items={[
              // {
              //   key: 'open',
              //   label: `Open folder: ${node.title}`,
              //   onClick: () => alert(`Open folder: ${node.title}`),
              // },
              {
                key: 'rename',
                label: `Rename`,
                onClick: () => {
                    setRenameNode(node);
                    setRenameValue(
                      (node as any).name ? (node as any).name
                        : ''
                    ); // Ensure only string is passed
                    console.log('Rename value set to:', node);
                    setShowRenameModal(true);
                  },
              },

            ]}
          />
        );
      } else if (typeof node.key === 'string' && node.key.startsWith('dataset')) {
        // File/item node
        return (
          <Menu
            items={[
              {
                key: 'visualize',
                label: `Visualize`,
                onClick: () => addTab(`${node.key}`, 'visualize', `Visualize`),
              },
              {
                key: 'query',
                label: `Query`,
                onClick: () => addTab(`${node.key}`, 'query', `Query`),
              },
            //   {
            //     key: 'delete',
            //     label: `Delete item: ${node.title}`,
            //     onClick: () => alert(`Delete item: ${node.title}`),
            //   },
            ]}
          />
        );
      }
      return <Menu items={[]} />;
    };
  // Context menu options

    return (
        <div style={{ ...borderStyle, marginRight: 8, padding: 8, position: 'relative', minHeight: '100%', borderRadius: borderRadiusLG }}>
          <div ref={treeRef}>
        <Tree
          showLine
          expandedKeys={expandedKeys}
          onExpand={keys => setExpandedKeys(keys.map(String))}
          // defaultExpandAll
          // defaultExpandedKeys ={['0-0', '0-0-0']} 
          treeData={treeNodes}
          showIcon
          // style={{ height: '100vh', width: '100%', overflowY: 'auto', overflowX: 'auto' }}
          onRightClick={({ event, node }) => {
            event.preventDefault();
            setContextMenu({
              x: event.clientX,
              y: event.clientY,
              node,
            });
          }}
        />
        {contextMenu && (
          <div
            style={{
              position: 'fixed',
              top: contextMenu.y,
              left: contextMenu.x,
              zIndex: 1000,
              background: '#fff',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              borderRadius: 4,
            }}
              onClick={e => {
                e.stopPropagation();
                setContextMenu(null); // Hide context menu when clicked
                }}
          >
             {getMenuForNode(contextMenu.node)}
          </div>
        )}
      </div>
      <Modal
        title="Add New Database"
        open={showAddDatabaseModal}
        onCancel={() => setShowAddDatabaseModal(false)}
        footer={[
          <Button key="cancel" onClick={() => setShowAddDatabaseModal(false)}>
            Cancel
          </Button>,
          <Button key="add" type="primary" onClick={handleAddDatabase}>
            Add
          </Button>,
        ]}
      >
        <Input
          placeholder="Database name"
          value={newDatabaseName}
          onChange={e => setNewDatabaseName(e.target.value)}
        />
      </Modal>

      {/* Rename Folder Modal */}
      <Modal
        title="Rename Database"
        open={showRenameModal}
        onCancel={() => {
          setShowRenameModal(false);
          setRenameValue('');
          setRenameNode(null);
        }}
        footer={[
          <Button key="cancel" onClick={() => {
            setShowRenameModal(false);
            setRenameValue('');
            setRenameNode(null);
          }}>
            Cancel
          </Button>,
          <Button key="rename" type="primary" onClick={handleRenameFolder}>
            Rename
          </Button>,
        ]}
      >
        <Input
          placeholder="database name"
          value={renameValue}
          onChange={e => setRenameValue(e.target.value)}
        />
      </Modal>
        </div>
    );
};

export default WorkspaceSidebar;
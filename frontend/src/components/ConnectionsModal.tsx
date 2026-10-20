import { useEffect, useMemo, useState } from "react";

import {
Modal,
Table,
Input,
Empty,
message,
Typography,
} from "antd";
import { SearchOutlined, } from "@ant-design/icons";
import { Connection } from "../types/dataset";
import crudService from "../api/crud";
import { AppLookup } from "../types/core";

const { Link } = Typography;

type Props = {
visible: boolean;
onClose: () => void;
};

export default function ConnectionsModal({
visible,
onClose,
}: Props) {
const [query, setQuery] = useState("");
const [connections, setConnections] = useState<Connection[]>([]);
const [dbTypes, setDbTypes] = useState<AppLookup[]>([]);   
const [loading, setLoading] = useState(false); 

const databaseConnectionService = useMemo(() => crudService<Connection>('/api/v1/database_connections'), []);
const lookupService = useMemo(() => crudService<AppLookup>('/api/v1/app_lookups'), []);

useEffect(() => {
        setLoading(true);
        databaseConnectionService.getAll()
            .then(data => {
                setConnections(data.items);
                setLoading(false);
            })
            .catch(() => {
                message.error('Failed to fetch connections');
                setLoading(false);
            });
    }, [databaseConnectionService]);


useEffect(() => {
          // Fetch database types from app lookups
          const filter = `filter=category:db_type,active:true`;
          lookupService.getAll(filter)
            .then((data) => {
              setDbTypes(data.items);
            })
            .catch((error) => {
              console.error('Error fetching database types:', error);
            });
        }, []);



const columns = [
    { title: 'Name', dataIndex: 'name', 
        key: 'name',
        render: (text: string, record: Connection) => (
            <Link href={`/dataset-from-db/${record.id}`}>{text}</Link>
        )
     },

    { title: 'Type', dataIndex: 'db_type', key: 'db_type', render: (type: number) => dbTypes.find(t => t.id === type)?.value || type },
     {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (status: boolean, record: Connection) => (
            <span>{status ? "Active" : "Inactive"}</span>
        ),
    },

];

return (
    <Modal
        title="Data Sources"
        open={visible}
        onCancel={onClose}
        footer={null}
        width={600}
    >
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
            <Input
                placeholder="Search by name, host, database, user or type"
                prefix={<SearchOutlined />}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                allowClear
                style={{ width: '100%' }}
            />
            
        </div>

        <Table
            rowKey="id"
            columns={columns}
            dataSource={connections}
            loading={loading}
            pagination={{ pageSize: 10 }}
            locale={{
                emptyText: <Empty description="No connections found" />,
            }}
        />
    </Modal>
);
}
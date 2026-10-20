import { Space, Table } from 'antd';
import type { TablePaginationConfig } from 'antd/es/table';
import {
  ReactElement,
  JSXElementConstructor,
  ReactNode,
  ReactPortal,
} from 'react';

const TableComponent = ({
  data = [],
  exclude_cols = [],
  column_order = [],
  pagination = false,
  title = null,
  headerButton = null,
  enableSorting = false,
  enableFiltering = false,
}: {
  data: object[],
  exclude_cols?: string[],
  column_order?: string[],
  pagination?: false | TablePaginationConfig,
  title?: string | ReactElement<any, string | JSXElementConstructor<any>> | ReactNode | ReactPortal | null;
  headerButton?: ReactNode;
   enableSorting?: boolean;
  enableFiltering?: boolean;
}) => {

    const allHeaders =
    Array.isArray(data) && data.length > 0 && typeof data[0] === 'object'
      ? Object.keys(data[0]).filter(header => !exclude_cols.includes(header))
      : [];

  // const headers =
  //   Array.isArray(data) && data.length > 0 && typeof data[0] === 'object'
  //     ? Object.keys(data[0]).filter(header => !exclude_cols.includes(header))
  //     : [];

   const headers = [
    ...column_order.filter(h => allHeaders.includes(h)),
    ...allHeaders.filter(h => !column_order.includes(h)),
  ];

  // const header_obj_list = headers.map(header => ({
  //   title: header,
  //   dataIndex: header,
  //   key: header,
  //   render: (text: any) => <span style={{ fontWeight: 'bold' }}>{text ?? ''}</span>,
  // }));

  // Generate filters for each column based on unique values in the data
  const getColumnFilters = (header: string) => {
    const uniqueValues = Array.from(new Set(data.map((row: any) => row[header]).filter(v => v !== undefined && v !== null)));
    return uniqueValues.map(value => ({
      text: String(value),
      value: value,
    }));
  };

  const header_obj_list = headers.map(header => ({
    title: header,
    dataIndex: header,
    key: header,
    render: (text: any) => <span style={{ fontWeight: 'bold' }}>{text ?? ''}</span>,
    sorter: enableSorting
      ? (a: any, b: any) => {
          if (typeof a[header] === 'number' && typeof b[header] === 'number') {
            return a[header] - b[header];
          }
          return String(a[header] ?? '').localeCompare(String(b[header] ?? ''));
        }
      : undefined,
    filters: enableFiltering ? getColumnFilters(header) : undefined,
    onFilter: enableFiltering
      ? (value: any, record: any) => String(record[header]) === String(value)
      : undefined,
  }));

  return (
    <>
      <style>
        {`
          th.ant-table-cell {
            font-weight: bold;
          }
          .ant-table-cell {
            white-space: nowrap;
          }
        `}
      </style>
      <Table
      // add extra button to the table header
         title={title !== null
          ? () => (
              <Space style={{ width: '100%', justifyContent: 'space-between', display: 'flex' }}>
                <span>{title}</span>
                {headerButton}
              </Space>
            )
          : undefined}
        dataSource={Array.isArray(data) ? data : []}
        columns={header_obj_list}
        size="small"
        bordered
        style={{ paddingBottom: '2px' }}
        scroll={{ x: 'max-content' }} // ✅ Fix here
        pagination={pagination}
      />
    </>
  );
};

export default TableComponent;
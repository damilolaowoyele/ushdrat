import React, { useState } from 'react';
import { Input, Button, Tooltip } from 'antd';
import { SearchOutlined } from '@ant-design/icons';

interface SearchInputProps {
    placeholder?: string;
    onSearch: (query: string) => void;
    query?: string;
}

const SearchInput: React.FC<SearchInputProps> = ({ placeholder = 'Search...', onSearch }) => {
    const [query, setQuery] = useState('');

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setQuery(event.target.value);
    };

    const handleSearch = () => {
        onSearch(query);
    };

    return (
        <>
        <Input
        placeholder={placeholder}
        style={{ borderRadius: '25px' }}
        size="large"
        value={query}
        onChange={handleInputChange}
        onPressEnter={handleSearch}
        suffix={
          <Tooltip title="search">
              <Button type="primary" shape="circle" icon={<SearchOutlined />} onClick={handleSearch} />          
              </Tooltip>
        }
      
      />
      {/* <Button
        type="primary"
        style={{ marginLeft: '10px', backgroundColor: '#18216d', borderColor: '#18216d' }}
        onClick={handleSearch}
        >
            Search
        </Button> */}
        </>
    );
};

export default SearchInput;
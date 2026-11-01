package com.ushdrat.platform.ingestion.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

public class TestConnectionDto {

    @JsonProperty("db_type")
    @JsonAlias({"dbType", "db_type"})
    private Integer dbType;

    private String host;
    private Integer port;
    private String database;
    private String username;
    private String password;

    public TestConnectionDto() {}

    public Integer getDbType() { return dbType; }
    public void setDbType(Integer dbType) { this.dbType = dbType; }

    public String getHost() { return host; }
    public void setHost(String host) { this.host = host; }

    public Integer getPort() { return port; }
    public void setPort(Integer port) { this.port = port; }

    public String getDatabase() { return database; }
    public void setDatabase(String database) { this.database = database; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}


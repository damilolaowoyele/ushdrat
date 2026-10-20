import React from "react";
import { Typography, Row, Col } from "antd";

const { Text } = Typography;

const AuthContainer: React.FC<{ content: React.ReactNode }> = ({ content }) => {
    return (
        <div
            style={{
                minHeight: "100vh",
                // background: "linear-gradient(135deg, #129990 0%, #e6f4ff 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
            }}
        >
            <Row
                style={{
                    width: "100%",
                    maxWidth: 900,
                    minHeight: 500,
                    background: "rgba(255,255,255,0.85)",
                    borderRadius: 24,
                    boxShadow: "0 8px 32px rgba(18,153,144,0.12)",
                    overflow: "hidden",
                }}
            >
                <Col
                    xs={0}
                    md={12}
                    style={{
                        background: "linear-gradient(135deg, #129990 60%, #e6f4ff 100%)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "48px 24px",
                    }}
                >
                    <img
                        src="/img/svg/test_logo_white.png"
                        alt="Logo"
                        style={{ width: 180, filter: "drop-shadow(0 2px 8px #12999044)" }}
                    />
                    <Text style={{ color: "#e6f4ff", fontSize: 18, textAlign: "center" }}>
                        Welcome to your AI-powered data assistant.<br />
                        Secure, fast, and always available.
                    </Text>
                </Col>
                <Col
                    xs={24}
                    md={12}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "48px 24px",
                    }}
                >
                    {content}
                </Col>
            </Row>
        </div>
    );
};

export default AuthContainer;
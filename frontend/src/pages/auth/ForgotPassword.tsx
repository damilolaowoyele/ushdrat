import { Row, Col, Card, Input, Button, Space, Spin, Alert, Form } from "antd";
import { lazy, useState } from "react";
import { notificationController } from "../../controllers/notificationController";
import  {forgotPassword} from "../../api/auth.api";
import { LoadingOutlined } from '@ant-design/icons';
import { ContactContainer, FormGroup, ButtonContainer, CustomNavLink } from "../../styles/auth_styles";
import { useTranslation } from "react-i18next";
import AuthContainer from "../../common/AuthContainter";

import React from "react";
import { Typography } from "antd";
import { MailOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;


const ForgotPassword = () => {
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(true);
  const { t } = useTranslation();
  const navigate = useNavigate();
  



  const handleSubmit = (values: { email: string }) => {
 
    if (values.email) {
      // Handle form submission
      console.log("Form submitted successfully!");

    } else {
      console.log("Form validation failed.");
    }


    setLoading(true);
    forgotPassword(values).then((response: any) => {
      if (response && response.message) {
        notificationController.success({ message: response.message });
        setShowForm(false);
        // navigate("/login");
      }
      setLoading(false);
    }).catch((error) => {
      notificationController.error({ message: error.message });
      setError(error.message);
      setShowForm(true);
      setLoading(false);
    });

    // dispatch(doLogin(values))
    //   .unwrap()
    //   .then(() => history.push('/'))
    //   .catch((err: { message: any; }) => {
    //     notificationController.error({ message: err.message });
    //     setLoading(false);
    //   });
  };

  return (
//     <ContactContainer>
//       <Row justify="space-between" align="middle">
    
//         <Col span={8} offset={8}>
//         <Card
//           title={<CardTitle title={"Forgot Password"} />}>
// {showForm && (
//             <FormGroup autoComplete="off" onSubmit={handleSubmit}>
//                  {error && (
//                 <Alert
//                   message={error}
//                   type="error"
//                   showIcon
//                   style={{ marginBottom: '20px' }}
//                 />
//               )}
//               <Col span={24}>
//                 <Input
//                   type="text"
//                   name="Email"
//                   placeholder="Your email address"
//                   size="large"
//                   onChange={handleUsernameChange}
//                 />
//               </Col>
//               <Col span={24}>
//               <Row style={{ marginTop: '20px'}}>
//               <Col span={12}>
//               <div style={{ paddingTop: '15px',paddingLeft: '5px'}}>
//               <CustomNavLink to={'/login'}>Login</CustomNavLink></div> </Col>
//       <Col span={10} offset={2}>
//       <ButtonContainer>
//                 {/* <Button name="submit">{t("Submit")}</Button> */}
//                 <Button disabled={loading} size='large' htmlType="submit" style={{ backgroundColor: '#18216d', borderColor: '#18216d', width: '200px', color: '#ffffff', borderRadius: '5px', marginTop: '5px' }}>
//                     <Space><span>{('Reset password')}</span>  {loading && <Spin style={{ color: '#fff'}} indicator={<LoadingOutlined spin />} />}</Space>   
//                     </Button>
//                     <br/>
//                 <CustomNavLink  to={'/register'}>{t('Create new account')}</CustomNavLink>

               
//               </ButtonContainer>
//               </Col>
//               </Row>
//               </Col>
      

//             </FormGroup>
// )}
// {!showForm && (
//   <Alert
//       message="Email sent to you successfully"
//       description="An email with instructions has been sent to your email address. Please check your inbox and follow the instructions to reset your password."
//       type="success"
//       showIcon
//     />)}
//             </Card>
//         </Col>
//       </Row>
//       <ButtonContainer style={{ paddingTop: '20px',paddingLeft: '5px'}}>
     
//       </ButtonContainer>
//       {/* <ButtonContainer>
//         <Btn name="logout" onClick={logout}>
//           {t("Logout")}
//         </Btn>
//         </ButtonContainer> */}
//     </ContactContainer>

  <AuthContainer content={ <Card
            style={{
              width: "100%",
              maxWidth: 350,
              borderRadius: 16,
              boxShadow: "0 2px 16px rgba(18,153,144,0.08)",
              border: "none",
              background: "#fff",
            }}
          >
            <Title level={3} style={{ textAlign: "center", marginBottom: 8, color: "#129990" }}>
              {t("Forgot Password")}
            </Title>
            <Text type="secondary" style={{ display: "block", textAlign: "center", marginBottom: 24 }}>
              {t("Enter your email address and we'll send you instructions to reset your password.")}
            </Text>{showForm && (
            <Form layout="vertical" onFinish={handleSubmit}>
              <Form.Item
                label={t("Email")}
                name="email"
                rules={[
                  { required: true, message: t("Please input your email!") },
                  { type: "email", message: t("Please enter a valid email!") },
                ]}
              >
                <Input
                  prefix={<MailOutlined style={{ color: "#129990" }} />}
                  placeholder={t("Email")}
                  size="large"
                />
              </Form.Item>
              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  size="large"
                  loading={loading}
                  style={{
                    background: "linear-gradient(90deg, #129990 60%, #0e7c6b 100%)",
                    border: "none",
                    fontWeight: 600,
                    letterSpacing: 1,
                  }}
                >
                  {t("Send Reset Instructions")}
                </Button>
              </Form.Item>
              <div style={{ textAlign: "center" }}>
                <Button
                  type="link"
                  style={{ color: "#129990", padding: 0 }}
                  onClick={() => navigate("/login")}
                >
                  {t("Back to Login")}
                </Button>
              </div>
            </Form>
            )}
            {!showForm && (
              <Alert
                  message={t("Email sent to you successfully")}
                  description={t("An email with instructions has been sent to your email address. Please check your inbox and follow the instructions to reset your password.")}
                  type="success"
                  showIcon
                />)}
          </Card>} />
  );
};

export default ForgotPassword;

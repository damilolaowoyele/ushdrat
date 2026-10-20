import { lazy, useState } from "react";
import { Row, Col, Card, Space, Spin, Input, Alert } from "antd";
import { useTranslation } from "react-i18next";
import {Button } from "antd";
import { useNavigate } from "react-router-dom";
import { useAppDispatch } from '../../hooks/reduxHooks';
import { doLogin } from '../../store/slices/authSlice';
import { notificationController } from '../../controllers/notificationController';
import { GithubOutlined, GoogleOutlined, LinkedinOutlined, LoadingOutlined } from '@ant-design/icons';
import { ContactContainer, FormGroup, ButtonContainer, CustomNavLink } from "../../styles/auth_styles";


 const CardTitle = lazy(() => import('../../components/CardTitle'));

const LoginForm = () => {
  //^4.24.14
 
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<"success" | "error">("success");
  const [alertTitle, setAlertTitle] = useState("");
  
  const handleUsernameChange = (
    e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setUsername(e.target.value);
  };
  const handlePasswordChange = (
    e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setPassword(e.target.value);
  };

  const handleLogin = (provider: string) => {
    window.location.href = `http://localhost:5080/login/${provider}`; // Replace with your Flask backend URL
  };
  

  // const logout = () => {
  //   // Handle logout logic here
  //   dispatch(doLogout())
  //     .unwrap()
  //     .then(() => history.push('/'))
  //     .catch((err: { message: any; }) => {
  //       notificationController.error({ message: err.message });
  //       setLoading(false);
  //     });
  // }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (username && password) {
      // Handle form submission
      console.log("Form submitted successfully!");

    } else {
      console.log("Form validation failed.");
    }

    const values = {
      email: username,
      password: password,
    };

    dispatch(doLogin(values))
      .unwrap()
      .then(() => navigate('/'))
      .catch((err: { message: any; }) => {
        notificationController.error({ message: err.message });
        setAlertMessage(err.message);
        setAlertType('error');
        setAlertTitle('Login Failed');
        setLoading(false);
      });
  };

  return (
    <ContactContainer>
      <Row justify="center" align="middle">
    
        <Col lg={8} md={16} sm={24} xs={24}>
        <Card
          title={<CardTitle title={'Login to your account'} />}>
            {alertMessage && (
            <Alert
              message={alertTitle}
              description={alertMessage}
              type={alertType}
              showIcon
              style={{ marginBottom: '20px' }}
            />)}

            <FormGroup autoComplete="off" onSubmit={handleSubmit}>
              <Col span={24} style={{ paddingBottom: '10px' }}>
                <Input
                  type="text"
                  name="name"
                  placeholder="Your username"
                size="large"
                  onChange={handleUsernameChange}
                />
              </Col>
              <Col span={24}>
                <Input
                  type="password"
                  name="password"
                    size="large"
                  placeholder="password"
                  onChange={handlePasswordChange}
                />
              </Col>
              <Col span={24}>
              <Row style={{ paddingTop: '10px' }}>
              <Col span={12}>
                <div style={{ paddingTop: '15px',paddingLeft: '5px' }}>
                  <CustomNavLink to={'/forgot-password'}>{t('Forgot your password?')}</CustomNavLink>
                </div> 
              </Col>
                <Col span={10} offset={2}>
                <ButtonContainer>
                      <Button disabled={loading} size='large' htmlType="submit" type="primary" style={{  width: '150px',  marginTop: '5px' }}>
                          <Space><span>{t('Login')}</span>  {loading && <Spin style={{ color: '#fff'}} indicator={<LoadingOutlined spin />} />}</Space>   
                              </Button>
                              <br/>
                          <CustomNavLink  to={'/register'}>{t('Create new account')}</CustomNavLink>

                </ButtonContainer>
              </Col>
              </Row>
              </Col>
      

            </FormGroup>

            <div style={{ display: 'none', flexDirection: 'column', gap: '10px', width: '100%', marginTop: '30px' }}>
              <Button type="primary" style={{ borderRadius: '5px'}} icon={<GoogleOutlined />} size="large" onClick={() => handleLogin('google')} block>
                {t('Login with Google')}
              </Button>
              <Button type="default" icon={<GithubOutlined />} size="large" onClick={() => handleLogin('github')} block>
                {t('Login with Github')}
              </Button>
              <Button type="default" icon={<LinkedinOutlined />} size="large" onClick={() => handleLogin('linkedin')} block>
                {t('Login with LinkedIn')}
              </Button>
            </div>

            </Card>
        </Col>
      </Row>
      <ButtonContainer style={{ paddingTop: '20px',paddingLeft: '5px'}}>
     
      </ButtonContainer>
    </ContactContainer>
  );
};

export default LoginForm;
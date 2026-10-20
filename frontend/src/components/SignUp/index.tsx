import { lazy, useState } from "react";
import { Row, Col, Card, Space, Spin, Input, Alert } from "antd";
import { useTranslation, withTranslation } from "react-i18next";
import { LoginProps } from "./types";
import { Button as BTN } from "antd";
import { useAppDispatch } from '../../hooks/reduxHooks';
import { doSignUp } from '../../store/slices/authSlice';
import { notificationController } from '../../controllers/notificationController';
import { ContactContainer, FormGroup, ButtonContainer, CustomNavLink } from "./styles";
import { LoadingOutlined } from '@ant-design/icons';
import { Link } from "react-router-dom";

  const CardTitle = lazy(() => import('../../components/CardTitle'));

const LoginForm = ({ title, id }: LoginProps) => {
  //^4.24.14
  const dispatch = useAppDispatch();

  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<"success" | "error">("success");
  const [alertTitle, setAlertTitle] = useState("");
  const [showForm, setShowForm] = useState(true);
  const { t } = useTranslation();
  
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
  const handleConfirmPasswordChange = (
    e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setConfirmPassword(e.target.value);
  };
  const handleFirstNameChange = (
    e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setFirstName(e.target.value);
  };
  const handleLastNameChange = (
    e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setLastName(e.target.value);
  };

  const handleOrganisationChange = (
    e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setOrganisation(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const values = {
      firstName: firstName,
      lastName: lastName,
      email: username,
      password: password,
      confirmPassword: confirmPassword,
      organisation: organisation,
    };

    setLoading(true);
    dispatch(doSignUp(values))
      .unwrap()
      .then(() => {
        notificationController.success({
          message: ('auth.signUpSuccessMessage'),
          description: ('auth.signUpSuccessDescription'),
        });
        // navigate('/login')
        setLoading(false);
        setAlertMessage(t('Your account has been created successfully!, please login to continue'));
        setAlertType("success");
        setAlertTitle(t('Account Created'));
        setShowForm(false);
      })
      .catch((err : { message: any; }) => {
        notificationController.error({ message: err.message });
        setLoading(false);
        setAlertMessage(err.message);
        setAlertType("error");
        setAlertTitle(t('Sign Up Failed'));
        setShowForm(true);
      });
  };

  return (
    <ContactContainer id={id}>
      <Row justify="space-between" align="middle">
    
        <Col span={8} offset={8}>
        <Card
          title={<CardTitle title={title} />}>
{alertMessage && (
  <Alert
    message={alertTitle}
    description={
      alertType === "success" ? (
        <span>
          {alertMessage}{"  "}
          <br />
          <Link to="/login" style={{ color: "#18216d", fontWeight: 500 }}>
            {t("Login to your account")}
          </Link>
        </span>
      ) : (
        alertMessage
      )
    }
    type={alertType}
    showIcon
    style={{ marginBottom: '10px' }}
  />
)}

{showForm && (

            <FormGroup autoComplete="off" onSubmit={handleSubmit}>
            <Col span={24}>
                <Input
                  type="text"
                  name={t("First name")}
                  size="large"
                  placeholder={t("Your first name")}
                  onChange={handleFirstNameChange}
                  style={{ marginBottom: '10px' }}
                />
              </Col>
              <Col span={24}>
                <Input
                  type="text"
                  size="large"
                  name={t("Last name")}
                  placeholder={t("Your last name")}
                  onChange={handleLastNameChange}
                  style={{ marginBottom: '10px' }}
                />
              </Col>
                 <Col span={24} style={{display: 'none'}}>
                <Input
                  type="text"
                  size="large"
                  name={t("Organisation")}
                  placeholder={t("enter the name of your organisation")}
                  onChange={handleOrganisationChange}
                  style={{ marginBottom: '10px' }}
                />
              </Col>
              <Col span={24}>
                <Input
                  type="text"
                  name={t("email")}
                  size="large"
                  placeholder={t("Your email address")}
                style={{ marginBottom: '10px' }}
                  onChange={handleUsernameChange}
                />
              </Col>
              <Col span={24}>
                <Input
                  type="password"
                  name={t("Password")}
                  size="large"
                  placeholder={t("Your password")}
                  style={{ marginBottom: '10px' }}
                  onChange={handlePasswordChange}
                />
              </Col>

              <Col span={24}>
                <Input
                  type="password"
                  name={t("re-password")}
                  placeholder={t("password")}
                  size="large"
                  style={{ marginBottom: '10px' }}
                  onChange={handleConfirmPasswordChange}
                />
              </Col>
              <Col span={24}>
              <Row>
              <Col span={12}>
              <div style={{ paddingTop: '20px',paddingLeft: '5px'}}>
              <CustomNavLink to={'/login'}>{t("Login to your account")}</CustomNavLink></div> </Col>
      <Col span={10} offset={2}>
      <ButtonContainer>
                {/* <Button name="submit">{t("Sign Up")}</Button> */}

                <BTN disabled={loading} size='large' htmlType="submit" type="primary">
                    <Space><span>{t('Sign Up')}</span>  {loading && <Spin style={{ color: '#fff'}} indicator={<LoadingOutlined spin />} />}</Space>   
                    </BTN>
                
              </ButtonContainer>
              </Col>
              </Row>
              </Col>
      

            </FormGroup>
            )}
            </Card>
        </Col>
      </Row>
      {/* <ButtonContainer>
        <Btn name="logout" onClick={logout}>
          {t("Logout")}
        </Btn>
        </ButtonContainer> */}
    </ContactContainer>
  );
};

export default withTranslation()(LoginForm);

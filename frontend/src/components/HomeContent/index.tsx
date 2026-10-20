import { Col, Row } from "antd";
import { withTranslation } from "react-i18next";
import { ContentBlockProps } from "./types";
import { SvgIcon } from "../../common/SvgIcon";
import {
  Content,
  ContentWrapper,
} from "./styles";
import { useTranslation } from 'react-i18next';

const ContentBlock = ({
  icon,
  title,
  content,
  id,
}: ContentBlockProps) => {
  const { t } = useTranslation();

  return (
    
 
        <Row
          justify="space-between"
          align="middle"
          id={id}
          // direction={direction}
        >
             <Col lg={13} md={13} sm={13} xs={24}>
            <ContentWrapper>
              <h6 style={{fontFamily:'Geologica Bold', fontSize: '56px', margin: '10px 0'}}>{t(title)}</h6>
              <Content style={{fontSize: '21px'}}>{t(content)}</Content>
              
            </ContentWrapper>
          </Col>
          <Col lg={9} md={9} sm={14} xs={24} style={{ display: "flex", justifyContent: "flex-end", alignItems: "center" }}>
            <SvgIcon src={icon} width="80%" height="80%" />
          </Col>
       
        </Row>
      
  );
};

export default withTranslation()(ContentBlock);

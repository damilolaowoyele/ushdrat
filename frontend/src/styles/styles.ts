import { createGlobalStyle } from "styled-components";


export const Styles = createGlobalStyle`

    @font-face {
        font-family: "Motiva Sans Light";
        src: url("/fonts/Motiva-Sans-Light.ttf") format("truetype");
        font-style: normal;
    }

    @font-face {
        font-family: "Motiva Sans Bold";
        src: url("/fonts/Motiva-Sans-Bold.ttf") format("truetype");
        font-style: normal;
    }
    
    @font-face {
        font-family: "Nunito Regular";
        src: url("/fonts/Nunito-Regular.ttf") format("truetype");
        font-style: normal;
    }
    
    
    @font-face {
        font-family: "Fredoka Regular";
        src: url("/fonts/Fredoka-Regular.ttf") format("truetype");
        font-style: normal;
    }
    
    @font-face {
        font-family: "Geologica Regular";
        src: url("/fonts/Geologica-Regular.ttf") format("truetype");
        font-style: normal;
    }

    @font-face {
        font-family: "Geologica Light";
        src: url("/fonts/Geologica-Light.ttf") format("truetype");
        font-style: normal;
    }

    @font-face {
        font-family: "Geologica Bold";
        src: url("/fonts/Geologica-Bold.ttf") format("truetype");
        font-style: normal;
    }

    body,
    html,
    a {
        font-family: 'Geologica Light', sans-serif !important;
        height: 100%;
        margin: 0;
        padding: 0;
    }

    :root {
    --border-color: #d9d9d9;
    }

    [data-theme='dark'] {
    --border-color: #303030;
    }

    :root {
    --border-dashed-color: #cccccc;
    }

    [data-theme='dark'] {
    --border-dashed-color: #303030;
    }

    :root {
    --primary-color: #096B68;
    }

    [data-theme='dark'] {
    --primary-color: #90D1CA;
    }

    :root {
    --background-color: #ffffff;
    }

    [data-theme='dark'] {
    --background-color: #1C1C1C;
    }

    #root {
        background-color: var(--background-color);
    }

    .ant-card-bordered {
        border: 1px solid var(--border-color) !important;
        box-shadow: none !important;
        border-radius: 8px !important;
    }
    :root {
        --btn-color-light: #FE5D26;
    }

`;




export const borderStyle: React.CSSProperties = {
 border: '1px solid var(--border-color)',
};

export const borderStyleDashed: React.CSSProperties = {
  border: '1px dashed var(--border-dashed-color)',
};

export const primaryColor: React.CSSProperties = {
  color: 'var(--primary-color)',    
};

export const backgroundColor: React.CSSProperties = {
  backgroundColor: 'var(--background-color)',
};

export const btnColorLight: React.CSSProperties = {
  backgroundColor: 'var(--btn-color-light)',
    color: '#fff',
};
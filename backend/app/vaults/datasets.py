datasets = [
    
    {

        "name": "Pregnant Women Who Received ARV for PMTCT",
        "description": "This dataset captures information on pregnant women who received antiretroviral (ARV) therapy for the prevention of mother-to-child transmission (PMTCT) of HIV. It forms part of broader monitoring efforts aimed at the elimination of vertical transmission (EVT) of HIV, which is a critical component of public health programs in countries with high HIV prevalence."
        "\n\n"
        "The dataset includes annual or quarterly statistics on the number and proportion of HIV-positive pregnant women who received ARV treatment during pregnancy. These interventions are essential in significantly reducing the risk of transmitting HIV from mother to child during pregnancy, labor, delivery, or breastfeeding."
        "\n\n"
        "The primary purpose of this dataset is to support the global and national tracking of progress toward eliminating mother-to-child transmission of HIV (EMTCT). It is used to assess the coverage and effectiveness of PMTCT programs and to identify gaps or areas requiring additional support."
        "\n\n"
        "In addition, the dataset informs policymakers, program managers, researchers, and international health agencies about the status and trends in PMTCT service delivery. It also aids in strategic planning, guiding resource allocation, and targeting interventions to improve maternal and child health outcomes related to HIV.",
        "category": "Public Health",
        "source": "https://aidsinfo.unaids.org/",
        "tags": ["HIV", "AIDS", "Antiretroviral Therapy (ART)", "PMTCT"],
        "is_public": True,
        "license": "Other",
        "version_code": "2023",
        "file_name": "Pregnant women who received ARV for PMTCT.parquet",
        "columns": [
            {
                "name": "Country",
                "data_type": "string",
                "description": "Name of the country"
            },
            {
                "name": "Value",
                "data_type": "string",
                "description": "Pregnant Women Who Received ARV for PMTCT"
            },
            {
                "name": "Upper",
                "data_type": "string",
                "description": "Upper limit of the Pregnant Women Who Received ARV for PMTCT"
            },
            {
                "name": "Lower",
                "data_type": "string",
                "description": "Lower limit of the Pregnant Women Who Received ARV for PMTCT"
            },
            {
                "name": "Year",
                "data_type": "string",
                "description": "Year of reporting"
            },
              {
                "name": "Footnote",
                "data_type": "string",
                "description": "Comments or notes regarding the data"
            },
        ]

    },
    {
        "name": "People Living with HIV on Antiretroviral Therapy",
        "description": "The People Living with HIV dataset contains data on individuals who have been diagnosed with and are currently living with Human Immunodeficiency Virus (HIV). This dataset is central to understanding the scale and distribution of the HIV epidemic across different populations and geographic regions. It includes estimates and reported figures disaggregated by factors such as age, sex, and sometimes geographic location, depending on the source and data quality. "
        "\n\n"
        "The data is typically collected and compiled through a combination of health facility reports, national surveillance systems, demographic surveys, and modeling tools used by global health agencies. It may include both diagnosed cases and estimates of undiagnosed individuals, offering a comprehensive view of the HIV burden. "
        "\n\n"
        "This dataset plays a critical role in tracking trends over time, identifying high-burden populations, and evaluating the impact of prevention, testing, and treatment programs. It supports national and global efforts to end the HIV epidemic by providing evidence for planning, policy development, and resource allocation. ",
        "category": "Public Health",
        "source": "https://aidsinfo.unaids.org/",
        "tags": ["HIV", "AIDS", "Antiretroviral Therapy (ART)"],
        "is_public": True,
        "license": "Other",
        "version_code": "2023",
        "file_name": "PLHIV.parquet",
        "columns": [
            {
                "name": "Country",
                "data_type": "string",
                "description": "Reporting country or region"
            },
            {
                "name": "Value",
                "data_type": "string",
                "description": "Total number of individuals on antiretroviral therapy (ART)"
            },
            {
                "name": "Upper",
                "data_type": "string",
                "description": "Upper limit of the total number of individuals on ART"
            },
            {
                "name": "Lower",
                "data_type": "string",
                "description": "Lower limit of the total number of individuals on ART"
            },
            {
                "name": "Year",
                "data_type": "string",
                "description": "Year of reporting"
            },
            {
                "name": "Footnote",
                "data_type": "string",
                "description": "Comments or notes regarding the data"
            },
       {
                "name": "AgeGroup",
                "data_type": "string",
                "description": "Age group of the individuals"
            }
        ]
    },
    {
        "name": "New HIV Infections",
        "description": "The New HIV Infections dataset provides data on the estimated number of individuals who acquired Human Immunodeficiency Virus (HIV) within a specific time period, typically reported annually. This dataset serves as a key indicator of the current dynamics of the HIV epidemic and reflects the effectiveness of prevention programs, public health interventions, and behavioral changes in different populations. "
        "\n\n"
        "The data may be disaggregated by age, sex, geographic location, and key populations such as men who have sex with men, sex workers, people who inject drugs, and adolescents. Estimates are often derived from surveillance systems, epidemiological models, and population-based surveys, especially in settings where testing and reporting coverage is limited."
        "\n\n"
        "Tracking new HIV infections is essential for evaluating progress toward global targets, including the UNAIDS 95-95-95 goals and the Sustainable Development Goal to end AIDS as a public health threat by 2030. It also guides the strategic design and targeting of prevention efforts such as pre-exposure prophylaxis (PrEP), condom distribution, harm reduction, and behavior change campaigns. This dataset is vital for policymakers, program managers, researchers, and global health agencies working to reduce the spread of HIV. ",
        "category": "Public Health",
        "source": "https://aidsinfo.unaids.org/",
        "tags": ["HIV", "AIDS", "Testing", "Public Health"],
        "is_public": True,
        "version_code": "2023",
        "license": "Other",
        "file_name": "New_HIV_infections_overall.parquet",
        "columns": [
            {
                "name": "Country",
                "data_type": "string",
                "description": "Reporting country or region"
            },
            {
                "name": "Value",
                "data_type": "string",
                "description": "Total number of new HIV infections"
            },
            {
                "name": "Upper",
                "data_type": "string",
                "description": "Upper limit of the total number of new HIV infections"
            },
            {
                "name": "Lower",
                "data_type": "string",
                "description": "Lower limit of the total number of new HIV infections"
            },
            {
                "name": "Year",
                "data_type": "string",
                "description": "Year of reporting"
            },
              {
                "name": "Footnote",
                "data_type": "string",
                "description": "Comments or notes regarding the data"
            },
            {
                "name": "AgeGroup",
                "data_type": "string",
                "description": "Age group of the individuals"
            }
        ]
    },
    {
        "name": "AIDS-Related Deaths",
        "description": "The AIDS-Related Deaths dataset contains data on the number of individuals who have died as a result of Acquired Immunodeficiency Syndrome (AIDS), which is the most advanced stage of HIV infection. These deaths occur primarily among people who either have not received timely antiretroviral therapy (ART) or whose treatment has failed due to various factors such as late diagnosis, poor adherence, drug resistance, or co-infections like tuberculosis."
        "\n\n"
        "This dataset typically includes annual estimates and may be disaggregated by age, sex, geographic location, and key populations. In many countries, especially those with limited vital registration systems, data are derived from statistical modeling, national surveillance, health facility reporting, and demographic surveys."
        "\n\n"
        "Monitoring AIDS-related mortality is critical for understanding the impact of the HIV epidemic, identifying gaps in treatment coverage, and assessing the effectiveness of national and global HIV responses. Trends in AIDS-related deaths help inform policy, guide resource allocation, and support strategic planning to improve access to and quality of HIV care and treatment services. ",
        "category": "Public Health",
        "source": "https://aidsinfo.unaids.org/",
        "tags": ["HIV", "AIDS", "Testing", "Public Health"],
        "is_public": True,
        "license": "Other",
        "version_code": "2023",
        "file_name": "AIDS_related_deaths.parquet",
        "columns": [
            {
                "name": "Country",
                "data_type": "string",
                "description": "Reporting country or region"
            },
            {
                "name": "Value",
                "data_type": "string",
                "description": "Total number of AIDS-related deaths"
            },
            {
                "name": "Upper",
                "data_type": "string",
                "description": "Upper limit of the AIDS-related deaths"
            },
            {
                "name": "Lower",
                "data_type": "string",
                "description": "Lower limit of the AIDS-related deaths"
            },
            {
                "name": "Year",
                "data_type": "string",
                "description": "Year of reporting"
            },
              {
                "name": "Footnote",
                "data_type": "string",
                "description": "Comments or notes regarding the data"
            },
            {
                "name": "AgeGroup",
                "data_type": "string",
                "description": "Age group of the individuals"
            }
        ]
    },
    {
        "name": "HIV Treatment Cascade Progress 95-95-95",
        "description": "The Treatment Cascade Progress 95-95-95 dataset provides data on national and subnational progress toward the global HIV treatment targets set by UNAIDS: that by 2030, 95% of all people living with HIV should know their HIV status, 95% of those diagnosed should be receiving sustained antiretroviral therapy (ART), and 95% of those on ART should have achieved viral suppression. This three-part framework, commonly referred to as the “95-95-95” targets, is a critical benchmark for ending AIDS as a public health threat."
        "\n\n"
        
        "The dataset typically includes disaggregated figures for each step of the cascade:"
        "1.	The number and percentage of people living with HIV who know their status."
        "2.	The number and percentage of those diagnosed who are receiving ART."
        "3.	The number and percentage of those on ART who are virally suppressed."
        "\n\n"
        ""
        "Data sources may include national health information systems, population-based surveys, cohort studies, and estimates produced by UNAIDS and national programs. In many cases, the data are broken down by age, sex, and geographic region to identify gaps and inequities in HIV service delivery."
        "\n\n"
        ""
        "This dataset is essential for policymakers, program implementers, researchers, and international organizations to monitor performance, strengthen the HIV care continuum, and allocate resources effectively. It highlights areas where interventions are succeeding and where additional efforts are needed to ensure that people living with HIV receive timely diagnosis, effective treatment, and sustained viral suppression.",
        "category": "Public Health",
        "source": "https://aidsinfo.unaids.org/",
        "tags": ["HIV", "AIDS", "Antiretroviral Therapy (ART)",],
        "is_public": True,
        "license": "Other",
        "version_code": "2023",
        "file_name": "Treatment cascade progress 95-95-95.parquet",
        "columns": [
            {
                "name": "Country",
                "data_type": "string",
                "description": "Reporting country or region"
            },
            {
                "name": "Value",
                "data_type": "string",
                "description": "Percentage of the specific indicator in the treatment cascade"
            },
            {
                "name": "Upper",
                "data_type": "string",
                "description": "Upper limit of the percentage for the specific indicator in the treatment cascade"
            },
            {
                "name": "Lower",
                "data_type": "string",
                "description": "Lower limit of the percentage for the specific indicator in the treatment cascade"
            },
            {
                "name": "Year",
                "data_type": "string",
                "description": "Year of reporting"
            },
              {
                "name": "Footnote",
                "data_type": "string",
                "description": "Comments or notes regarding the data"
            },
            {
                "name":"Indicator",
                "data_type": "string",
                "description": "Specific indicator of the treatment cascade (e.g., diagnosed, on ART, virally suppressed)"
            }
            
        ]
    },
    {
        "name": "HIV Treatment cascade",
        "description": "This dataset captures key stages in the continuum of HIV care, from diagnosis to successful viral suppression. Often referred to as the HIV care continuum, the treatment cascade illustrates how individuals living with HIV progress through successive steps of healthcare engagement: being diagnosed, linked to care, initiated on antiretroviral therapy (ART), and achieving viral load suppression. This dataset helps visualize where gaps exist in the delivery and uptake of HIV services. "
        "\n\n"
        "The dataset typically includes counts and percentages for each stage of the cascade, often disaggregated by demographics such as age, sex, geographic location, and key populations. Common indicators include the total number of people living with HIV (estimated), the number diagnosed, the number receiving ART, and the number who are virally suppressed. Some datasets may include additional steps, such as linkage to care, retention in care, or adherence to treatment."
        "\n\n"
        "Monitoring the treatment cascade is vital for evaluating national HIV program performance, identifying bottlenecks in service delivery, and improving health outcomes for people living with HIV. It provides actionable insights for policymakers, health program managers, donors, and researchers working to close the gaps in the HIV response.",
        "category": "Public Health",
        "source": "https://aidsinfo.unaids.org/",
        "tags": ["HIV", "AIDS", "Testing", "Public Health"],
        "is_public": True,
        "license": "Other",
        "version_code": "2023",
        "file_name": "Treatment cascade.parquet",
        "columns": [
            {
                "name": "Country",
                "data_type": "string",
                "description": "Reporting country or region"
            },
            {
                "name": "Value",
                "data_type": "string",
                "description": "Percentage of the specific stage in the treatment cascade"
            },
            {
                "name": "Upper",
                "data_type": "string",
                "description": "Upper limit of the percentage of the specific stage in the treatment cascade"
            },
            {
                "name": "Lower",
                "data_type": "string",
                "description": "Lower limit of the percentage of the specific stage in the treatment cascade"
            },
            {
                "name": "Year",
                "data_type": "string",
                "description": "Year of reporting"
            },
              {
                "name": "Footnote",
                "data_type": "string",
                "description": "Comments or notes regarding the data"
            },
        ]
    },
    {
        "name": "Coverage of Pregnant Women Who Receive ARV for PMTCT",
        "description": "The Coverage of Pregnant Women Who Receive ARV for PMTCT dataset tracks the proportion of HIV-positive pregnant women who received antiretroviral (ARV) therapy as part of services for the prevention of mother-to-child transmission (PMTCT) of HIV. This indicator is a key measure of national and global efforts to eliminate vertical transmission—the transmission of HIV from a mother to her child during pregnancy, childbirth, or breastfeeding."
        "\n\n"
        "The dataset typically includes the total number of HIV-positive pregnant women identified within a reporting period and the number and percentage of those who were provided with ARV therapy for PMTCT. It may also include disaggregation by age, geographic location, and type of ARV regimen provided. Data are sourced from national health information systems, PMTCT program reports, and global health agencies such as UNAIDS, WHO, and UNICEF."
        "\n\n"
        "This dataset is essential for monitoring program coverage and identifying gaps in service delivery that could increase the risk of vertical transmission. High coverage of ARV therapy among pregnant women is critical for reducing new pediatric HIV infections and for achieving global targets related to the elimination of mother-to-child transmission (EMTCT). The data support policy decisions, program planning, and resource allocation by governments, international organizations, and public health stakeholders working to ensure that all pregnant women living with HIV have access to lifesaving treatment.",
        "category": "Public Health",
        "source": "https://aidsinfo.unaids.org/",
        "tags": ["HIV", "AIDS", "Testing", "Public Health"],
        "is_public": True,
        "license": "Other",
        "version_code": "2023",
        "file_name": "Coverage of pregnant women who receive ARV for PMTCT.parquet",
        "columns": [
            {
                "name": "Country",
                "data_type": "string",
                "description": "Reporting country or region"
            },
            {
                "name": "Value",
                "data_type": "string",
                "description": "Percentage of pregnant Women Who Receive ARV for PMTCT"
            },
            {
                "name": "Upper",
                "data_type": "string",
                "description": "Upper limit of the percentage of pregnant Women Who Receive ARV for PMTCT"
            },
            {
                "name": "Lower",
                "data_type": "string",
                "description": "Lower limit of the percentage of pregnant Women Who Receive ARV for PMTCT"
            },
            {
                "name": "Year",
                "data_type": "string",
                "description": "Year of reporting"
            },
              {
                "name": "Footnote",
                "data_type": "string",
                "description": "Comments or notes regarding the data"
            },
        ]
    },
    {
        "name": "Pregnant Women Needing ARV for PMTCT",
        "description": "The Pregnant Women Needing ARV for PMTCT dataset provides data on the estimated number of HIV-positive pregnant women who require antiretroviral (ARV) therapy to prevent the transmission of HIV to their infants. This is a key indicator in the global effort to eliminate vertical (mother-to-child) transmission of HIV, which remains a significant public health challenge in many low- and middle-income countries."
        "\n"
        "\n"
        "The dataset includes annual or quarterly estimates of the total number of pregnant women living with HIV who need ARV for the prevention of mother-to-child transmission (PMTCT), regardless of whether they received it. These estimates are often derived from modeling tools and national surveillance systems, especially in settings where comprehensive testing and reporting systems are not fully in place. The dataset may be disaggregated by age group, region, or other demographic characteristics, depending on data availability."
        "\n"
        "\n"
        "This dataset is critical for assessing the coverage gap in PMTCT programs by comparing the number of women needing ARV with the number actually receiving treatment. It informs policymakers, health program managers, donors, and researchers about the scale of need, helping to guide program planning, resource allocation, and targeted interventions. Ultimately, ensuring that all pregnant women in need receive ARV therapy is essential to preventing new pediatric HIV infections and achieving the goal of eliminating mother-to-child transmission of HIV",
        "category": "Public Health",
        "source": "https://aidsinfo.unaids.org/",
        "tags": ["HIV", "AIDS", "Testing", "Public Health"],
        "is_public": True,
        "license": "Other",
        "version_code": "2023",
        "file_name": "Pregnant women needing ARV for PMTCT.parquet",
        "columns": [
            {
                "name": "Country",
                "data_type": "string",
                "description": "Reporting country or region"
            },
            {
                "name": "Value",
                "data_type": "string",
                "description": "Total number of pregnant women needing ARV for PMTCT"
            },
            {
                "name": "Upper",
                "data_type": "string",
                "description": "Upper limit of the total number of pregnant women needing ARV for PMTCT"
            },
            {
                "name": "Lower",
                "data_type": "string",
                "description": "Lower limit of the total number of pregnant women needing ARV for PMTCT"
            },
            {
                "name": "Year",
                "data_type": "string",
                "description": "Year of reporting"
            },
              {
                "name": "Footnote",
                "data_type": "string",
                "description": "Comments or notes regarding the data"
            },
        ]
    },
    {
        "name": "Vertical Transmission Rate",
        "description": "The Vertical Transmission Rate dataset presents data on the proportion of infants born to HIV-positive mothers who acquire HIV, either during pregnancy, childbirth, or breastfeeding. This metric, known as the vertical transmission rate, is a core indicator used to evaluate the effectiveness of national and global efforts aimed at the elimination of mother-to-child transmission (EMTCT) of HIV."
        "\n"
        "\n"
        "The dataset typically includes annual or periodic estimates of the vertical transmission rate, expressed as a percentage of total HIV-exposed infants who test positive for HIV within a specified time frame. The rate may be calculated at birth, at six weeks, or at the end of the breastfeeding period, depending on country protocols and data availability. In some datasets, the rate may be further disaggregated by factors such as maternal ARV coverage, timing of ART initiation, or geographic region."
        "\n"
        "\n"
        "This dataset is essential for identifying gaps in PMTCT programs and for assessing progress toward the global EMTCT validation criteria, which define successful elimination as a vertical transmission rate of less than 2% in non-breastfeeding populations and less than 5% in breastfeeding populations. It provides critical insight for public health officials, program managers, and policymakers to refine strategies, improve service delivery, and ultimately prevent new pediatric HIV infections.",
        "category": "Public Health",
        "source": "https://aidsinfo.unaids.org/",
        "tags": ["HIV", "AIDS", "Testing", "Public Health"],
        "is_public": True,
        "license": "Other",
        "version_code": "2023",
        "file_name": "Vertical transmission rate.parquet",
        "columns": [
            {
                "name": "Country",
                "data_type": "string",
                "description": "Reporting country or region"
            },
            {
                "name": "Value",
                "data_type": "string",
                "description": "Percentage of infants born to HIV-positive mothers who acquire HIV"
            },
            {
                "name": "Upper",
                "data_type": "string",
                "description": "Upper limit of the percentage of infants born to HIV-positive mothers who acquire HIV"
            },
            {
                "name": "Lower",
                "data_type": "string",
                "description": "Lower limit of the percentage of infants born to HIV-positive mothers who acquire HIV"
            },
            {
                "name": "Year",
                "data_type": "string",
                "description": "Year of reporting"
            },
              {
                "name": "Footnote",
                "data_type": "string",
                "description": "Comments or notes regarding the data"
            },
        ]
    },
    {
        "name": "New HIV Infections Averted Due to PMTCT",
        "description": "The New HIV Infections Averted Due to PMTCT dataset provides estimates of the number of pediatric HIV infections prevented through the effective implementation of prevention of mother-to-child transmission (PMTCT) interventions. This indicator reflects the impact of national and global efforts to eliminate vertical transmission of HIV by ensuring that HIV-positive pregnant women receive timely and appropriate antiretroviral (ARV) therapy during pregnancy, delivery, and breastfeeding."
        "\n"
        "\n"
        "The dataset typically includes annual or periodic estimates of new HIV infections averted among infants born to HIV-positive mothers, calculated by comparing observed or modeled transmission rates with expected rates in the absence of PMTCT services. It may be disaggregated by country, region, and programmatic variables such as ARV coverage or maternal treatment regimens."
        "\n"
        "\n"
        "This dataset is vital for evaluating the effectiveness and impact of PMTCT programs, measuring progress toward elimination of mother-to-child transmission (EMTCT) goals, and advocating for sustained investments in HIV prevention services for women and children. It is widely used by policymakers, global health agencies, donors, and researchers to monitor health system performance, guide resource allocation, and strengthen maternal and child health outcomes in the context of HIV.",
        "category": "Public Health",
        "source": "https://aidsinfo.unaids.org/",
        "tags": ["HIV", "AIDS", "Testing", "Public Health"],
        "is_public": True,
        "license": "Other",
        "version_code": "2023",
        "file_name": "New HIV Infections averted due to PMTCT.parquet",
        "columns": [
            {
                "name": "Country",
                "data_type": "string",
                "description": "Reporting country or region"
            },
            {
                "name": "Value",
                "data_type": "string",
                "description": "Total number of new HIV infections averted due to PMTCT"
            },
            {
                "name": "Upper",
                "data_type": "string",
                "description": "Upper limit of the total number of new HIV infections averted due to PMTCT"
            },
            {
                "name": "Lower",
                "data_type": "string",
                "description": "Lower limit of the total number of new HIV infections averted due to PMTCT"
            },
            {
                "name": "Year",
                "data_type": "string",
                "description": "Year of reporting"
            },
              {
                "name": "Footnote",
                "data_type": "string",
                "description": "Comments or notes regarding the data"
            },
        ]
    },
    {
        "name": "HIV Early Infant Diagnosis",
        "description": "The Early Infant Diagnosis dataset captures data on HIV testing among infants born to HIV-positive mothers, typically within the first two months of life. Early Infant Diagnosis (EID) is a critical component of prevention of mother-to-child transmission (PMTCT) programs, enabling the timely identification of HIV-exposed infants who may have acquired the virus during pregnancy, delivery, or breastfeeding. Early detection allows for prompt initiation of antiretroviral therapy (ART), which significantly improves survival and health outcomes."
        "\n"
        "\n"
        "The dataset generally includes the number and percentage of HIV-exposed infants who received a virological HIV test (such as PCR) within a defined time period after birth—often by 2 months or 6 weeks. It may also include data disaggregated by age, sex, geographic location, and whether the infant received follow-up testing. Data are usually sourced from national health information systems, PMTCT program reports, and laboratory databases."
        "\n"
        "\n"
        "This dataset is essential for tracking the performance and coverage of EID services and for identifying gaps in early testing that could delay treatment for HIV-positive infants. It supports efforts toward the elimination of vertical transmission (EVT) by ensuring that every HIV-exposed infant is tested and linked to care in a timely manner. The data are used by national programs, global health agencies, donors, and researchers to monitor progress, inform policies, and improve maternal and child health outcomes in the context of HIV.",
        "category": "Public Health",
        "source": "https://aidsinfo.unaids.org/",
        "tags": ["HIV", "AIDS", "Testing", "EID"],
        "is_public": True,
        "license": "Other",
        "version_code": "2023",
        "file_name": "Early infant diagnosis.parquet",
        "columns": [
            {
                "name": "Country",
                "data_type": "string",
                "description": "Reporting country or region"
            },
            {
                "name": "Value",
                "data_type": "string",
                "description": "Percentage of infants born to HIV-positive mothers who received early infant diagnosis (EID)"
            },
            {
                "name": "Upper",
                "data_type": "string",
                "description": "Upper limit of the percentage of infants born to HIV-positive mothers who received early infant diagnosis (EID)"
            },
            {
                "name": "Lower",
                "data_type": "string",
                "description": "Lower limit of the percentage of infants born to HIV-positive mothers who received early infant diagnosis (EID)"
            },
            {
                "name": "Year",
                "data_type": "string",
                "description": "Year of reporting"
            },
              {
                "name": "Footnote",
                "data_type": "string",
                "description": "Comments or notes regarding the data"
            },
        ]
    },
    {
        "name": "HIV Testing Among Pregnant Women",
        "description": "The HIV Testing Among Pregnant Women dataset captures information on the coverage and uptake of HIV testing among pregnant women, a fundamental entry point for the prevention of mother-to-child transmission (PMTCT) of HIV. Early identification of HIV-positive pregnant women is critical to initiating timely antiretroviral therapy (ART) to reduce the risk of vertical transmission during pregnancy, delivery, or breastfeeding."
        "\n"
        "\n"
        "The dataset typically includes the number and percentage of pregnant women who were tested for HIV during antenatal care (ANC) visits within a given reporting period, often disaggregated by age, region, and timing of the test (e.g., first ANC visit or later in pregnancy). It may also include repeat testing data for women who initially tested HIV-negative but are re-tested later in pregnancy or during breastfeeding."
        "\n"
        "\n"
        "This dataset is a key indicator of PMTCT program reach and effectiveness, providing insights into the accessibility and quality of antenatal HIV services. High HIV testing coverage among pregnant women is essential for achieving the elimination of vertical transmission (EVT) and meeting global targets such as the UNAIDS 95-95-95 goals and the Sustainable Development Goal to end AIDS by 2030. The data are used by policymakers, public health officials, program managers, and international partners to strengthen maternal health systems, improve early detection, and ensure that no opportunity for HIV prevention is missed during pregnancy.",
        "category": "Public Health",
        "source": "https://aidsinfo.unaids.org/",
        "tags": ["HIV", "AIDS", "Testing", "HTS", "PMTCT"],
        "is_public": True,
        "version_code": "2023",
        "license": "Other",
        "file_name": "HIV testing among pregnant women.parquet",
        "columns": [
            {
                "name": "Country",
                "data_type": "string",
                "description": "Reporting country or region"
            },
            {
                "name": "Value",
                "data_type": "string",
                "description": "Number of pregnant women tested for HIV"
            },
            {
                "name": "Upper",
                "data_type": "string",
                "description": "Upper limit of the number of pregnant women tested for HIV"
            },
            {
                "name": "Lower",
                "data_type": "string",
                "description": "Lower limit of the number of pregnant women tested for HIV"
            },
            {
                "name": "Year",
                "data_type": "string",
                "description": "Year of reporting"
            },
              {
                "name": "Footnote",
                "data_type": "string",
                "description": "Comments or notes regarding the data"
            },
        ]
    },
    {
        "name": "HIV-Exposed Children Who Are Uninfected",
        "description": "The HIV-Exposed Children Who Are Uninfected dataset provides data on children born to HIV-positive mothers who did not acquire HIV, despite being exposed during pregnancy, childbirth, or breastfeeding. These children are often referred to as HIV-exposed uninfected (HEU) children. While these children are not living with HIV, they may face unique health risks and developmental challenges due to in-utero exposure to HIV and antiretroviral medications, as well as potential socio-environmental vulnerabilities."
        "\n"
        "\n"
        "The dataset typically includes the number and proportion of HIV-exposed children who test negative for HIV at the end of the exposure period (often after breastfeeding has ceased), disaggregated by age, sex, geographic location, and sometimes maternal treatment status. Data sources may include early infant diagnosis (EID) programs, PMTCT follow-up records, and national HIV surveillance systems."
        "\n"
        "\n"
        "Tracking the number of uninfected HIV-exposed children is essential for evaluating the effectiveness of PMTCT programs, measuring progress toward the elimination of vertical transmission (EVT), and understanding the broader health needs of this growing population. This dataset supports public health planning, informs maternal and child health strategies, and enables researchers and policymakers to address both prevention success and the long-term well-being of HEU children.",
        "category": "Public Health",
        "source": "https://aidsinfo.unaids.org/",
        "tags": ["HIV", "AIDS", "Testing", "EID", "HEI"],
        "is_public": True,
        "license": "Other",
        "version_code": "2023",
        "file_name": "HIV-exposed children who are uninfected.parquet",
        "columns": [
            {
                "name": "Country",
                "data_type": "string",
                "description": "Reporting country or region"
            },
            {
                "name": "Value",
                "data_type": "string",
                "description": "Number of HIV-exposed children who are uninfected"
            },
            {
                "name": "Upper",
                "data_type": "string",
                "description": "Upper limit of the number of HIV-exposed children who are uninfected"
            },
            {
                "name": "Lower",
                "data_type": "string",
                "description": "Lower limit of the number of HIV-exposed children who are uninfected"
            },
            {
                "name": "Year",
                "data_type": "string",
                "description": "Year of reporting"
            },
              {
                "name": "Footnote",
                "data_type": "string",
                "description": "Comments or notes regarding the data"
            },
        ]
    },
    {
        "name": "HIV Expenditure Country Reported",
        "description": "The HIV Expenditure Country Reported dataset provides information on national-level HIV-related spending, as reported by countries through routine monitoring systems and financial tracking exercises. This dataset includes expenditures on HIV prevention, treatment, care, support services, and health system strengthening, and may also capture spending on program management, enabling environments, and social protection for people affected by HIV."
        "\n"
        "\n"
        "Data are typically reported by countries using standardized tools such as the National AIDS Spending Assessment (NASA) or through Global AIDS Monitoring (GAM) frameworks supported by UNAIDS and partners. Expenditures are often disaggregated by funding source (e.g., domestic public, international donors, out-of-pocket), spending category, and sometimes by population group or geographic region."
        "\n"
        "\n"
        "This dataset is essential for understanding how resources are allocated and utilized in national HIV responses. It enables countries and stakeholders to assess financial sustainability, identify funding gaps, improve efficiency, and align investments with epidemiological needs and strategic priorities. The data also support accountability, transparency, and advocacy efforts, and contribute to global monitoring of progress toward universal health coverage and the Sustainable Development Goals (SDGs).",
        "category": "Public Health",
        "source": "https://aidsinfo.unaids.org/",
        "tags": ["HIV", "AIDS", "Expenditure", "Public Health"],
        "is_public": True,
        "version_code": "2023",
        "license": "Other",
        "file_name": "HIV expenditure_Country-reported.parquet",
        "columns": [
            {
                "name": "Country",
                "data_type": "string",
                "description": "Reporting country or region"
            },
            {
                "name": "Value",
                "data_type": "string",
                "description": "Amount of HIV expenditure reported by the country"
            },
            {
                "name": "Upper",
                "data_type": "string",
                "description": "Upper limit of the amount of HIV expenditure reported by the country"
            },
            {
                "name": "Lower",
                "data_type": "string",
                "description": "Lower limit of the amount of HIV expenditure reported by the country"
            },
            {
                "name": "Year",
                "data_type": "string",
                "description": "Year of reporting"
            },
              {
                "name": "Footnote",
                "data_type": "string",
                "description": "Comments or notes regarding the data"
            },
        ]
    },
    {
        "name": "Trend of New HIV Infections",
        "description": "The Trend of New HIV Infections dataset presents a yearly data on the number of new HIV infections over a defined period, typically reported annually. This dataset is critical for understanding the evolution and dynamics of the HIV epidemic, as it shows how the rate of HIV transmission is changing within a population over time. It helps identify whether prevention efforts are effective and where additional interventions may be needed."
        "\n"
        "\n"
        "The dataset includes the estimated number of people newly infected with HIV each year, often disaggregated by age, sex, geographic region, and key populations (such as sex workers, men who have sex with men, and people who inject drugs). In many countries, these figures are based on a combination of surveillance data, population-based surveys, and epidemiological modeling supported by institutions like UNAIDS and national health authorities."
        "\n"
        "\n"
        "Monitoring trends in new HIV infections is essential for measuring progress toward epidemic control, guiding prevention programming, and assessing alignment with global targets such as the UNAIDS 95-95-95 goals and the Sustainable Development Goal of ending AIDS as a public health threat by 2030. The dataset is used by policymakers, public health officials, researchers, and global partners to track changes in HIV incidence and to design targeted, evidence-based responses.",
        "category": "Public Health",
        "source": "https://aidsinfo.unaids.org/",
        "tags": ["HIV", "AIDS", "Expenditure", "Global Fund"],
        "is_public": True,
        "version_code": "2023",
        "license": "Other",
        "file_name": "Trend of new HIV infections.parquet",
        "columns": [
            {
                "name": "Country",
                "data_type": "string",
                "description": "Reporting country or region"
            },
            {
                "name": "Value",
                "data_type": "string",
                "description": "Number of new HIV infections"
            },
            {
                "name": "Upper",
                "data_type": "string",
                "description": "Upper limit of the number of HIV infections"
            },
            {
                "name": "Lower",
                "data_type": "string",
                "description": "Lower limit of the number of HIV infections"
            },
            {
                "name": "Year",
                "data_type": "string",
                "description": "Year of reporting"
            },
              {
                "name": "Footnote",
                "data_type": "string",
                "description": "Comments or notes regarding the data"
            },
        ]
    },
    
]

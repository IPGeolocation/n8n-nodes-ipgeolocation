# IP Geolocation n8n Integration

## Overview

The n8n + IPGeolocation.io integration makes it simple to use the full [**IPGeolocation.io v3**](https://ipgeolocation.io) APIs inside your n8n automation workflows. You do not need to write code or handle API requests because everything can be automated through clear and simple actions.

With this integration, you can quickly get helpful information about any IP address. This includes location details, network ownership, security risk information, user agent data, time zone details, and even basic astronomy information. You can use this data to improve your workflows, personalize user experiences, and make your automation more secure.

It allows you to automate retrieval of:

- Geolocation information for any IP address
- Threat intelligence and security risk details
- Network ownership and ASN information
- Time zone data and time conversion tools
- Astronomy information such as sunrise and sunset
- User agent details including browser, operating system, and device type

---

## IPGeolocation Node Installation Guide 
### Installing IPGeolocation Node via n8n Editor (Recommended)

Since the IPGeolocation node is verified by n8n, you can easily find and install it directly from the n8n Editor without any manual setup.

#### Steps to Install from n8n Editor

**1. Open n8n Editor**

Log in to your n8n instance (Cloud or Self-Hosted).

**2. Open Nodes Panel**

Click on the **“+” (Add node)** button.

**3. Search for the Node**

In the search bar, type **IPGeolocation**.  
Because the node is verified, it will appear directly in the search results.

**4. Install the Node**

Click on the **IPGeolocation** node.  
n8n will automatically install and enable it.

**5. Start Using the Node**

Once installed, the node is ready to be used in your workflows.


### Community Nodes
For users on n8n v0.187+, your instance owner can install this node from Community Nodes.

1. Go to **Settings > Community Nodes**.
2. Select **Install**.
3. Enter `n8n-nodes-ipgeolocation` in the "Enter npm package name".
4. Agree to the risks of using community nodes: select I understand the risks of installing unverified code from a public source.
5. Select **Install**.

### Manual Installation

It explains how to install and use the **official
`n8n-nodes-ipgeolocation` package**, developed and maintained by
**[IPGeolocation.io](https://ipgeolocation.io)**.\
Follow the steps below to integrate our IP Geolocation capabilities
directly into your n8n workflows.

#### Start n8n Once (to generate the .n8n folder)

``` bash
npx n8n
```

After it opens, close it. This ensures the `.n8n` directory is
generated.


#### Navigate to the n8n configuration directory

``` bash
cd ~/.n8n
```

#### Create a directory for custom nodes

``` bash
mkdir custom
cd custom
```

#### Initialize npm inside the custom folder

``` bash
npm init -y
```

#### Install the official IPGeolocation.io n8n node

``` bash
npm install n8n-nodes-ipgeolocation@latest
```

This [npm package](https://www.npmjs.com/package/n8n-nodes-ipgeolocation) is the official IPGeolocation.io integration for n8n,
enabling powerful IP lookup, time zone, geolocation, and security data
directly inside your workflows.

#### Restart n8n

After the installation, restart your n8n instance using:

``` bash
npx n8n
```

n8n will automatically load all custom nodes located in the
`.n8n/custom` folder, including the **IPGeolocation** node.


#### You're Ready to Go!

You can now use the **IPGeolocation** node inside n8n to:

-   Retrieve IP Geolocation data
-   Detect time zone information
-   Perform IP Security checks
-   Enrich workflows with location-based intelligence

---

## API Key & Connection Setup

To use IPGeolocation.io with **n8n**, you need a valid **API key**. Follow these steps carefully:

### Create or log in to your IPGeolocation.io account

- Go to [**IPGeolocation.io**](https://ipgeolocation.io/).
- If you don’t have an account, click [**Sign Up**](https://app.ipgeolocation.io/signup) and complete the registration.
- If you already have an account, click [**Sign in**](https://app.ipgeolocation.io/login) and enter your credentials.

### Obtain your API Key

- After logging in, go to your [**dashboard**](https://app.ipgeolocation.io/dashboard).
- Copy your **API Key**. You’ll need it to connect n8n with IPGeolocation.io.

### Open n8n and create a workflow

- Go to [n8n instance](https://n8n.io/) and log in or sign up.
- Click + from your sidebar and create a new workflow from scratch.
- You will see a canvas where you can add nodes.

### Add an IPGeolocation node
- Make sure you have the **IPGeolocation** node installed.
- Click the **+** button to add a node.
- Search for **IPGeolocation** in the nodes search bar.

### Set up the connection

- Paste the **API Key** you copied earlier into the required field.
- Click **Save** to authenticate the connection.

![API key connection setup in n8n](https://static.ipgeolocation.io/web-assets/images/integrations/n8n/setup-connection.png)

### Test the connection

- n8n will attempt to connect using your API key.
- If successful, n8n shows a green check and “Connection tested successfully.”

![Successful connection test in n8n](https://static.ipgeolocation.io/web-assets/images/integrations/n8n/successful-connection.png)

- If there’s an error, double-check your API Key and make sure it’s active and valid for the plan you’re using.

![Connection error in n8n](https://static.ipgeolocation.io/web-assets/images/integrations/n8n/error-connecting.png)

### Use your connection

- Once connected, this API key is available for **all IPGeolocation nodes** in your n8n workflows.
- You can now use it to perform actions like **Get IP Geolocation**, **Get User Agent Info**, or **Get Bulk IP Geolocation**, depending on your API plan.

---

## Actions Availability across our Plans

The availability of actions depends on the plan you are subscribed to. The following table provides a detailed overview of which actions are included in each plan, helping you quickly identify the plan that suits your needs.

| **Action Name (as Shown in n8n)** | **Free** | **Paid** |
| --- | --- | --- |
| **Get IP Geolocation** | ✔ | ✔ |
| **Get Bulk IP Geolocation** | ✖ | ✔ |
| **Get IP Security** | ✖ | ✔ |
| **Get Bulk IP Security** | ✖ | ✔ |
| **Get ASN Info** | ✖ | ✔ |
| **Get Abuse Contact Info** | ✖ | ✔ |
| **Get Astronomy Info** | ✔ | ✔ |
| **Get Astronomy Timeseries Information** | ✔ | ✔ |
| **Get Timezone Info** | ✔ | ✔ |
| **Get Time Conversion** | ✔ | ✔ |
| **Get User Agent Info** | ✖ | ✔ |
| **Get Bulk User Agents Info** | ✖ | ✔ |

For full pricing details and to choose your plan, see the [pricing page](https://ipgeolocation.io/pricing.html).

---

## Actions

Below is a structured reference of all actions in this integration.

### **Geolocation**

#### **Get IP Geolocation**

Retrieves full geolocation data of a single IPv4/IPv6 address.

- **Input:** IP Address
- **Outputs:** location.country_name, location.city, location.latitude, location.longitude and [many more](https://ipgeolocation.io/documentation/ip-location-api.html#location-json-object-reference)

#### **Get Bulk IP Geolocation**

Retrieves geolocation for up to 50,000 IPs per request.

- **Input:** Array of IPs
- **Outputs:** Collection of geolocation objects

![IP geolocation lookup in n8n](https://static.ipgeolocation.io/web-assets/images/integrations/n8n/ip-geolocation-v3.png)

### **Security**

#### **Get IP Security**

Security insights such as proxy, VPN, Tor, threat score, cloud and proxy providers.

- **Input:** IP Address
- **Outputs:** security.is_proxy, security.is_vpn, security.threat_score, security.is_cloud_provider and [more security fields](https://ipgeolocation.io/documentation/ip-security-api.html#security-json-object-reference)

#### **Get Bulk IP Security**

Security assessment for multiple IPs.

- **Input:** Array of IPs
- **Outputs:** Collection of [security data](https://ipgeolocation.io/documentation/ip-security-api.html#security-json-object-reference)

![IP security lookup in n8n](https://static.ipgeolocation.io/web-assets/images/integrations/n8n/ip-security-v3.png)

### **Network Intelligence**

#### **Get ASN Info**

Provides a simple way to retrieve accurate information about an Autonomous System Number (ASN) and its associated IPv4 and IPv6 address ranges.

- **Input:** IP or ASN number
- **Outputs:** asn.as_number, asn.organization and [more ASN fields](https://ipgeolocation.io/documentation/asn-api.html#reference-to-asn-api-response)

![ASN lookup in n8n](https://static.ipgeolocation.io/web-assets/images/integrations/n8n/asn-v3.png)

#### **Get Abuse Contact Info**

Includes the contact's name, organization, kind (group or individual), postal address, emails and phone numbers. This information helps identify the entity responsible for handling abuse reports.

- **Input:** IP Address
- **Outputs:** abuse.emails, abuse.kind and [more abuse contact fields](https://ipgeolocation.io/documentation/ip-abuse-contact-api.html#reference-to-abuse-contact-api-response)

![IP abuse contact lookup in n8n](https://static.ipgeolocation.io/web-assets/images/integrations/n8n/abuse-v3.png)

### **Time Services**

The free **Time Zone API** and **Time Conversion API** provide date and time-related information such as current time, date in various formats, week, month, year, Unix timestamps, UTC/GMT offset and daylight saving time from a time zone name, any IPv4 or IPv6 address or geolocation coordinates, IATA code, ICAO code, or UN/LOCODE.

#### **Get Timezone Info**

It can be consumed with the following input variations:

- For a Time Zone Name
- For any Address (preferably a city address)
- For any location coordinates (latitude & longitude)
- For any IP address
- For any IATA code
- For any ICAO code
- For any UN/LOCODE
- **Outputs:** time_zone.name, time_zone.current_time, time_zone.date_time_wti and [more time zone fields](https://ipgeolocation.io/documentation/timezone-api.html#reference-to-time-zone-api-response)

![Time zone lookup in n8n](https://static.ipgeolocation.io/web-assets/images/integrations/n8n/timezone-v3.png)

#### **Get Time Conversion**

Converts a time from one of the following options

- Convert Time using Time Zone Names
- Convert Time using Location
- Convert Time using Coordinates
- Convert Time using IATA codes
- Convert Time using ICAO codes
- Convert Time using UN/LOCODEs

**Output:** Converted [date/time](https://ipgeolocation.io/documentation/timezone-api.html#reference-to-time-conversion-api-response)

![Time conversion in n8n](https://static.ipgeolocation.io/web-assets/images/integrations/n8n/time-conversion.png)

### **Astronomy**

Provides timings for sunrise, sunset, moonrise, moonset, sun azimuth, moon azimuth, sun altitude, moon altitude, sun distance from Earth and moon distance from Earth.

#### **Get Astronomy Info**

- **Outputs:** astronomy.sunrise, astronomy.sunset, astronomy.moon_phase and [many more.](https://ipgeolocation.io/documentation/astronomy-api.html#reference-to-astronomy-api-response)

![Astronomy lookup in n8n](https://static.ipgeolocation.io/web-assets/images/integrations/n8n/astronomy.png)

#### **Get Astronomy Timeseries Information**

- **Outputs:** Daily astronomy data for a defined date range.

![Astronomy date-range lookup in n8n](https://static.ipgeolocation.io/web-assets/images/integrations/n8n/astronomy-timeseries.png)

### **User-Agent Parsing**

Provides detailed client system information, allowing for the detection of bots, crawlers, and potential attackers.

#### **Get User Agent Info**

- **Input:** User agent string
- **Outputs:** provides name, device and [operating system information](https://ipgeolocation.io/documentation/user-agent-api.html#reference-to-user-agent-api-response).

![User agent parsing in n8n](https://static.ipgeolocation.io/web-assets/images/integrations/n8n/user-agent.png)

#### **Get Bulk User Agents Info**

- **Input:** Array of User agent strings
- **Outputs:** Collection of parsed user agent objects

![Bulk user agent parsing in n8n](https://static.ipgeolocation.io/web-assets/images/integrations/n8n/bulk-user-agent.png)

---

## Use Cases

Some of the use cases are provided as follows.

### **E‑commerce Fraud & Network Vetting**

**Actions:** Get IP Security, Get Abuse Contact Info, Get ASN Info

**Scenario:** Validate order IPs before processing.

- Trigger: Shopify/WooCommerce detects a new order.
- Step 1: Get IP Security: Check for proxy/VPN.
- Step 2: Get ASN Info: Find ISP & organization.
- Filter: Only proceed if *not* a proxy AND not a cloud provider.
- If high-risk: Tag the order “Fraud Review”

---

### **Personalized Content & Time‑Aware Scheduling**

**Actions:** Get IP Geolocation, Get Timezone Info, Get Time Conversion

**Scenario:** Send newsletter at **10 AM local time**.

- Step 1: Get IP Geolocation: Get currency + country.
- Step 2: Get Timezone Info: Get exact time zone.
- Step 3: Get Time Conversion: Convert 10:00 on the intended send date from the recipient's IANA time zone to the scheduler's time zone (UTC in this example).
- Step 4: Email tool: Schedule the message for that converted time.

---

### **Bulk Data Enrichment & Reporting**

**Actions:** Get Bulk IP Geolocation, Get Bulk IP Security, plus the n8n Aggregate and Split Out nodes

**Scenario:** Enrich 5,000+ IPs with location + threat scoring.

- Fetch rows from Google Sheets.
- Aggregate IPs into an array.
- Bulk lookup for location and security.
- Iterate results.
- Update rows with new fields: city, country_name, threat_score.

---

### **Astronomy‑Based IoT Scheduling**

**Actions:** Get Astronomy Info, Get Astronomy Timeseries Information

**Scenario:** Automate IoT actions based on sunrise, sunset, and moon phase.

- Daily schedule at midnight.
- Get Astronomy Info: Get sunrise & moon phase.
- Save results in a Data table or Airtable.
- IoT app triggers actions after sunrise.

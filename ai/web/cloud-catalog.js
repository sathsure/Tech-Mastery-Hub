// Services share a job, but their APIs, guarantees and prices differ. Blank
// slots mean this guide has no example for that provider.
export const providers = new Map([
  ["aws",["AWS","Amazon Web Services","https://aws.amazon.com/products/"]],
  ["azure",["Azure","Microsoft Azure","https://azure.microsoft.com/en-us/products/"]],
  ["gcp",["Google Cloud","GCP,Google Cloud Platform","https://cloud.google.com/products"]],
  ["oraclecloud",["Oracle Cloud","OCI,Oracle Cloud Infrastructure","https://www.oracle.com/cloud/"]],
  ["ibmcloud",["IBM Cloud","IBM Cloud Platform","https://www.ibm.com/cloud/products"]]
]);

// A separate ID for each service lets a résumé distinguish Amazon S3 from
// a general knowledge of AWS, and GKE from Kubernetes itself.
const rows=[
  ["Compute","Virtual machines","Run a web server on a machine you manage.","Machine size, disk, network","ec2","azvm:Azure Virtual Machines:Azure VM","gce:Compute Engine:Google Compute Engine,GCE","ocivm:OCI Compute","ibmvm:IBM Virtual Servers for VPC"],
  ["Compute","Functions","Run a short task when a file arrives.","Trigger, handler, timeout","lambda","azfn:Azure Functions","gcfn:Cloud Run functions:Google Cloud Functions,GCP Cloud Functions","ocifn:OCI Functions"],
  ["Compute","Managed Kubernetes","Run services as pods on a managed Kubernetes cluster.","Cluster, nodes, workloads","eks:Amazon EKS:EKS,AWS EKS,Elastic Kubernetes Service","aks:Azure Kubernetes Service:AKS","gke:Google Kubernetes Engine:GKE","oke:OCI Kubernetes Engine:OKE","iks:IBM Cloud Kubernetes Service:IKS"],
  ["Compute","Container hosting","Run a containerized API without managing a Kubernetes cluster yourself.","Container image, service, scaling","ecs:Amazon ECS:ECS,Elastic Container Service","aca:Azure Container Apps","gcrun:Cloud Run:Google Cloud Run",null,"codeengine:IBM Cloud Code Engine"],
  ["Storage & data","Object storage","Keep uploads and receipts as files in object storage.","Objects, keys, access rules","s3","azblob:Azure Blob Storage:Blob Storage","gcs:Cloud Storage:Google Cloud Storage,GCS","ocistore:OCI Object Storage","ibmstore:IBM Cloud Object Storage"],
  ["Storage & data","Relational database","Store orders and payments in related SQL tables.","Tables, transactions, backups","rds:Amazon RDS:RDS,AWS RDS","azsql:Azure SQL Database:Azure SQL","gcsql:Cloud SQL:Google Cloud SQL","ocidb:Oracle Autonomous Database", "ibmpg:IBM Cloud Databases for PostgreSQL"],
  ["Storage & data","NoSQL database","Look up a user profile by its ID.","Keys, records, indexing","dynamo:DynamoDB:Amazon DynamoDB","cosmos:Azure Cosmos DB:CosmosDB","firestore:Firestore:Cloud Firestore"],
  ["Storage & data","Search","Search a product catalog by text.","Index, document, query","awssearch","azsearch:Azure AI Search"],
  ["Network & access","Private network","Control which services can reach a private database.","Subnets, routing, firewall rules","vpc:Amazon VPC:AWS VPC","vnet:Azure Virtual Network:VNet","gcvpc:Google Cloud VPC:GCP VPC","vcn:OCI Virtual Cloud Network:VCN","ibmvpc:IBM Cloud VPC"],
  ["Network & access","Access control","Allow a service to read only the data it needs.","Identity, roles, permissions","iam","azrbac:Azure RBAC","giam:Google Cloud IAM:GCP IAM","ociiam:OCI IAM","ibmiam:IBM Cloud IAM"],
  ["Network & access","API gateway","Expose an API and apply access rules before requests reach the service.","Routes, policies, backends","awsgw","azapi:Azure API Management:APIM","gapi:Google Cloud API Gateway:GCP API Gateway","ociapi:OCI API Gateway"],
  ["Network & access","Content delivery","Serve cached images from a location near the visitor.","Origin, cache, edge location","cloudfront:CloudFront:Amazon CloudFront","azfront:Azure Front Door","gcdn:Cloud CDN:Google Cloud CDN"],
  ["Messaging","Task queue","Queue a shipping job for a worker to process later.","Message, worker, retries","sqs:Amazon SQS:SQS,Simple Queue Service","azbus:Azure Service Bus","gctasks:Cloud Tasks:Google Cloud Tasks","ociqueue:OCI Queue"],
  ["Messaging","Publish and subscribe","Notify billing and shipping when an order is placed.","Events, topics, subscriptions","sns:Amazon SNS:SNS,Simple Notification Service","azgrid:Azure Event Grid","pubsub:Cloud Pub/Sub:Google Pub/Sub,GCP Pub/Sub,Google Cloud Pub/Sub","ocinotify:OCI Notifications"],
  ["Delivery & ops","Image registry","Publish a versioned container image for deployment.","Repository, image, digest","ecr:Amazon ECR:ECR,Elastic Container Registry","acr:Azure Container Registry:ACR","gar:Artifact Registry:Google Artifact Registry","ocireg:OCI Container Registry:OCIR","ibmreg:IBM Cloud Container Registry"],
  ["Delivery & ops","Monitoring","Track response times and alert the team when requests fail.","Metrics, dashboards, alerts","cw:CloudWatch:Amazon CloudWatch","azmon:Azure Monitor","gmon:Cloud Monitoring:Google Cloud Monitoring","ocimon:OCI Monitoring"],
  ["Delivery & ops","Infrastructure as code","Describe a repeatable environment in configuration files.","Resources, configuration, deployments","cfn","arm:Azure Resource Manager:ARM templates","ginfra:Infrastructure Manager:Google Cloud Infrastructure Manager","ocirm:OCI Resource Manager"],
  ["Delivery & ops","Git hosting","Review and version the application source code.","Repository, branch, commit","codecommit","azrepos:Azure Repos"],
  ["AI","Foundation models","Call a hosted model to summarize a support request.","Models, prompts, responses","bedrock","azopenai:Azure OpenAI:Azure OpenAI Service","geminivertex:Gemini on Vertex AI","ocigen:OCI Generative AI","watson:IBM watsonx.ai:watsonx.ai"],
  ["AI","Machine learning","Train a prediction model and publish it as an endpoint.","Training data, model, deployment","sagemaker","azureml:Azure Machine Learning:Azure ML","vertex:Vertex AI:Google Vertex AI","ocids:OCI Data Science"]
];
export const services = new Map();
export const cloudJobs=rows.map(([category,role,example,parts,...slots])=>{
  const ids=[];
  for (const [index,provider] of [...providers.keys()].entries()) {
    if (!slots[index]) continue;
    const [id,name,aliases=""]=slots[index].split(":");
    services.set(id,{provider,category,role,example,parts,name,aliases:aliases?aliases.split(","):[]});
    ids.push(id);
  }
  return {category,role,example,ids};
});
export const servicesFor = provider=>[...services.keys()].filter(id=>services.get(id).provider===provider);
export const sharedJobs = (a,b)=>cloudJobs.filter(row=>row.ids.some(id=>services.get(id).provider===a)&&row.ids.some(id=>services.get(id).provider===b));

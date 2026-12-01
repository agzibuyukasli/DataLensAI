// Read-only real HTTP regression; start the API separately. Synthetic CSV stays in memory.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const base = new URL(process.argv[2] ?? 'http://localhost:5199');
assert.ok(['localhost', '127.0.0.1'].includes(base.hostname), 'Use a local review API');
const csv = 'X,Y\n' + Array.from({length:60},(_,i)=>`${i+1},${2*(i+1)+i%3}`).join('\n');
const cases = [
    {name:'dot decimal',input:'0.5',expected:0.5}, {name:'scientific',input:'5e-1',expected:0.5},
    {name:'omitted',input:undefined,expected:0.5}, {name:'dot fraction',input:'0.125',expected:0.125},
    {name:'lower bound',input:'0',expected:0}, {name:'upper bound',input:'1',expected:1},
    ...['','PRIVATE_INVALID_THRESHOLD','NaN','Infinity','-Infinity','0,5','-0.1','1.1','1e309'].map((input,index)=>({name:`invalid ${index+1}`,input,expected:undefined}))
];
const results = [];
for(const item of cases){
    const form=new FormData();form.append('file',new File([csv],'synthetic-threshold.csv'));
    form.append('columnNames','X');form.append('columnNames','Y');
    if(item.input!==undefined)form.append('threshold',item.input);
    const response=await fetch(new URL('/api/anomalies/multivariate',base),{method:'POST',body:form});
    const body=await response.json();
    if(item.expected!==undefined){
        assert.equal(response.status,200,item.name);assert.equal(body.threshold,item.expected,item.name);
        assert.equal(body.method,'ML.NET Randomized PCA');assert.equal(body.rank,1);assert.equal(body.analyzedRecordCount,60);
        results.push({case:item.name,status:response.status,threshold:body.threshold});
    }else{
        assert.equal(response.status,400,item.name);assert.ok(body.errors?.threshold?.length,item.name);
        assert.equal(JSON.stringify(body).includes('PRIVATE_INVALID_THRESHOLD'),false);
        results.push({case:item.name,status:response.status});
    }
}
const swagger=await(await fetch(new URL('/swagger/v1/swagger.json',base))).json();
let schema=swagger.paths['/api/anomalies/multivariate'].post.requestBody.content['multipart/form-data'].schema;
if(schema.$ref)schema=swagger.components.schemas[schema.$ref.split('/').at(-1)];
assert.equal(schema.properties.threshold.type,'number');assert.equal(schema.properties.threshold.default,0.5);
const report={results,swaggerNumericDefaultPreserved:true,description:schema.properties.threshold.description??null,databaseWrites:0};
await fs.writeFile('.setup/step30-1-http.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));

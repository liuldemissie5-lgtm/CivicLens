import assert from "node:assert/strict";
import {validateStudentRegistration,createIssue,reportsForStudent} from "../sprints/sprint-1/Liul_Demissie/code/student-reporting.js";
import {updateIssueStatus,filterIssues,progressForIssue} from "../sprints/sprint-1/Abraham/code/issue-tracking.js";
import {assignIssueToDepartment,issuesForDepartment} from "../sprints/sprint-1/Ribkage/code/department-setup.js";
import {normalizeIssueInput,canEditIssue,editSubmittedIssue} from "../sprints/sprint-2/Liul_Demissie/code/reporting-improvements.js";
import {supportIssue,addIssueComment,popularIssues} from "../sprints/sprint-2/Abraham/code/community-engagement.js";
import {recordProgress,staffCanAccessIssue} from "../sprints/sprint-2/Ribkage/code/department-management.js";
import {validateIssueRecord,integrationSummary} from "../sprints/sprint-3/Liul_Demissie/code/integration-validation.js";
import {searchAcrossIssues} from "../sprints/sprint-3/Abraham/code/community-regression.js";
import {resolutionIsComplete,finalIssueAudit} from "../sprints/sprint-3/Ribkage/code/resolution-regression.js";

assert.equal(validateStudentRegistration({name:"A",email:"a@b.com",studentId:"1",password:"12345678"}).valid,true);
const issue=createIssue({title:"Water",category:"Water",location:"Block A",description:"Water issue here"}, "student-1");
assert.equal(reportsForStudent([issue],"student-1").length,1);
const tracked=updateIssueStatus(issue,"In Progress","staff-1","Checking");
assert.equal(progressForIssue(tracked).current,"In Progress");
assert.equal(filterIssues([tracked],{query:"water"}).length,1);
const assigned=assignIssueToDepartment(issue,"IT Support","admin");
assert.equal(issuesForDepartment([assigned],"IT Support").length,1);
assert.equal(canEditIssue(issue,"student-1"),true);
assert.equal(normalizeIssueInput({title:"  Test  "}).title,"Test");
const edited=editSubmittedIssue(issue,{title:"Updated"}, "student-1");
assert.equal(edited.title,"Updated");
const supported=supportIssue(issue,"student-2");
assert.equal(supported.supports.length,1);
const commented=addIssueComment(supported,"student-2","Thanks");
assert.equal(commented.comments.length,1);
assert.equal(popularIssues([supported])[0].id,issue.id);
const progressed=recordProgress(assigned,"staff-1","Resolved","Fixed");
assert.equal(staffCanAccessIssue({role:"staff",department:"IT Support"},assigned),true);
assert.equal(validateIssueRecord(issue).valid,true);
assert.equal(integrationSummary({users:[{role:"student",email:"a@b.com"}],issues:[issue]}).invalidIssues,0);
assert.equal(searchAcrossIssues([issue],"water").length,1);
assert.equal(resolutionIsComplete(progressed),true);
assert.equal(finalIssueAudit([progressed]).resolved,1);
console.log("CivicLens sprint source-module smoke tests passed.");

// Additional negative tests

// Invalid student registration must fail
assert.equal(
    validateStudentRegistration({
        name: "",
        email: "wrong-email",
        studentId: "",
        password: "123"
    }).valid,
    false,
    "Invalid student registration should be rejected"
);

// A student must not see another student's reports
assert.equal(
    reportsForStudent([issue], "another-student").length,
    0,
    "Students should only see their own reports"
);

// Another student must not edit this issue
assert.equal(
    canEditIssue(issue, "another-student"),
    false,
    "Unauthorized issue editing should be rejected"
);

// Empty issue records must be rejected
assert.equal(
    validateIssueRecord({}).valid,
    false,
    "Empty issue records should be invalid"
);

console.log("Additional negative tests passed.");

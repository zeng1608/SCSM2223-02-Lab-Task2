const taskcounter=document.getElementById("taskCounter");
const taskLists =document.querySelectorAll(".task-list");

function updateTaskCounter(){
	let totalTasks=0;
	taskLists.forEach((list)=>{
	totalTasks += list.children.length;
	});
	taskCounter.textContent=totalTasks;
}
upodateTaskCounters();
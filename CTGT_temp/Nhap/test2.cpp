#include <iostream>
using namespace std;
struct Employee {
	string ID, Name,Roomname;
	double Salary;
}; 
struct Node{
	Employee data;
	Node *pNext;
};
Node *createNode(Employee e){
	Node *p=new Node;
	p->data=e;
	p->pNext=NULL;
	return p;
}
void createList(Node *&L){
	L=NULL;
}
Employee inputNV(Employee &nv){
	cout<<"ID: ";getline(cin,nv.ID);
	cout<<"Name: ";getline(cin,nv.Name);
	cout<<"Salary: ";cin>>nv.Salary;
	cin.ignore(1000,'\n');
	cout<<"Roomname: ";getline(cin,nv.Roomname);

	return nv;
}
void insertFirst(Node *&L, Employee e){
	Node *p;
	p=createNode(e);
	if(L==NULL)	L=p;
	else{
		p->pNext=L;
		L=p;
	}
}
//Node *delLast(Node *&L){
//	if(L==NULL) return NULL;
//	if(L->pNext == NULL){
//		delete L;
//		L=NULL;
//		return NULL;
//	}
//	Node *runNode=L,*preNode=NULL;
//	while(runNode -> pNext !=NULL){
//		preNode=runNode;
//		runNode=runNode->pNext;
//	}
//	delete runNode;
//	preNode->pNext=NULL;
//	return L;
//}
Node *inputList(Node *&L, int &n,Employee nv){
	do{
	cout<<"Nhap so nhan vien n = ";cin>>n;
	}while(n<=0);
	cin.ignore(1000,'\n');
	for(int i=1;i<=n;i++){
		cout<<"\nNhap thong tin nhan vien thu "<<i<<":"<<endl;
		insertFirst(L,inputNV(nv));
	}
	return L;
}
void printEmployee(Employee nv){
	cout<<nv.ID <<"\t"<<nv.Name<<"\t"<<nv.Salary<<"\t"<<nv.Roomname<<"\n";
}
void findRoomname(Node *&L,string room){
	Node *p=L;
		cout<<"ID\tName\tSalary\tRoom\n";
		while(p!=NULL){
		if(p->data.Roomname==room){
		printEmployee(p->data);
		}
		p=p->pNext;
	}
}
int main(){
	int n;
	Node *p=NULL;
	Employee nv,e;
	p=inputList(p,n,nv);
	
	string room;
	cout<<"Nhap ten phong can tim la: ";
	cin.ignore();
	getline(cin,room);
	cout<<"Danh sach nhan vien theo ten phong la:\n";
	findRoomname(p,room);
	
	return 0;
}

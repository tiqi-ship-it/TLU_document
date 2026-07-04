/*Cac khai bao */
#include <iostream>
using namespace std;

typedef float Pt;
typedef struct Nt
  { Pt ND;
    Nt* LK;
  } Nut;
typedef Nut* Danh_Sach;

/*Khai báo các hàm nguyên mau tai dây*/
Danh_Sach L_KhoiTao(); //Khoi tao mot danh sach rong (nul)
void L_HuyBo(Danh_Sach &L); //Xoa bo mot danh sach L cho truoc: giai phong bo nho
bool L_KTRong(Danh_Sach L); //Kiem tra xem danh sach L co rong (True) hay khong (False)
Pt L_XemPT(Danh_Sach L); //lay ra noi dung cua phan tu tai con tro L
void L_ChenPTDau(Danh_Sach &L, Pt X); //Chen them phan tu co noi dung X vao sau vi tri tro boi L
void L_XoaPTDau(Danh_Sach &L, Pt &X); //lay noi dung phan tu sau con tro L, sau do xoa phan tu do khoi danh sach
void in(Danh_Sach L);

int main()
  { //Chuong trinh chinh dethu nghiem cac ham da viet tai day
  	Danh_Sach L = L_KhoiTao();
  	L_ChenPTDau(L,1);// 1
  	L_ChenPTDau(L,2);// 2->1
	cout << (L_KTRong(L) ? "Rong!\n" : "Khong rong!\n");
  	L_ChenPTDau(L,3);// 3->2->1
  	
  	in(L);
  	cout << "\nPhan tu dau co gia tri la: " << L_XemPT(L);
  	float x;
	
  	L_XoaPTDau(L,x);
  	cout << "\nPhan tu bi xoa khoi mang la: " << x;
  	cout << "\nDanh sach sau khi xoa:";in(L);
  	
  	L_HuyBo(L);
  };
  
/*Dinh nghia các ham tai day */
Danh_Sach L_KhoiTao(){
	return NULL;
};
void L_HuyBo(Danh_Sach &L){
	if(L == NULL) return;
	
	Danh_Sach p = L->LK; // trong nay list la con tro cuoi con list->next la con tro dau
	Danh_Sach cur = p;
	
	do{
		Danh_Sach tmp = cur;
		cur=cur->LK;
		delete tmp;
	}while(cur!=p);
	
	L = NULL;
};
bool L_KTRong(Danh_Sach L){
	return (L == NULL);
};
Pt L_XemPT(Danh_Sach L){
	return L->LK->ND;
};
void L_ChenPTDau(Danh_Sach &L, Pt X){
	Danh_Sach u = new Nut();
	u->ND = X;
	
	if(L == NULL)
	{
		u->LK=u;
		L = u;
	}
	else
	{
		u->LK = L->LK;
		L->LK = u;
	}
};
void L_XoaPTDau(Danh_Sach &L, Pt &X){
	if(L == NULL) return;
	
	if(L->LK == L)
	{
		X = L->ND;
		delete L;
		L = NULL;
		return;
	}
	
	Danh_Sach p = L->LK;
	X = p->ND;
	L->LK = p->LK;
	delete p;
};
void in(Danh_Sach L){
	if(L == NULL) return;
	
	Danh_Sach cur = L->LK;
	do{
		cout << cur->ND;
		cur=cur->LK;
		if (cur != L->LK) cout << " ";
	}while(cur!=L->LK);
};

/*
void clistMoveNext(Danh_Sach &L) {
    if (L != NULL)
        L = L->next;
}

Pt clistFront(Danh_Sach &L)
{
	return L->LK->ND;
};

Pt clistFront(Danh_Sach &L)
{
	return L->ND;
};

void pushBack(Danh_Sach &L, Pt &X)
{
	Danh_Sach u = new Nut();
	u->ND = X;
	
	if(L == NULL)
	{
		u->LK = u;
		L = u;
	}
	else
	{
		u->LK=L->LK;
		L->LK=u;
		L = u;
	}
*/

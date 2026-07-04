/*Cac khai bao */
#include <iostream>
using namespace std;
typedef float Pt;
typedef struct Nt{
	Pt ND;
    Nt* LK_Truoc;
    Nt* LK_Sau;
  }Nut;
typedef Nut* Danh_Sach;

/*Khai báo các hàm nguyên mau tai dây*/
Danh_Sach L_KhoiTao(); //Khoi tao mot danh sach rong (nul)
void L_HuyBo(Danh_Sach &L); //Xoa bo mot danh sach L cho truoc: giai phong bo nho
bool L_KTRong(Danh_Sach L); //Kiem tra xem danh sach L co rong (True) hay khong (False)
Pt L_XemPTDau(Danh_Sach L); //lay ra noi dung cua phan tu dau tien cua dah sach L
Pt L_XemPTCuoi(Danh_Sach L); //lay ra noi dung cua phan tu cuoi cung cua dah sach L
void L_ChenPTDau(Danh_Sach &L, Pt X);
void L_ChenPTGiua(Danh_Sach &L, Danh_Sach P, Pt X); //Chen them phan tu co noi dung X vao vi tri tro boi P trong danh sach L
Pt L_XoaPTDau(Danh_Sach &L, Danh_Sach P); //lay noi dung phan tu tro boi P trong danh sach L, sau do xoa phan tu do khoi danh sach
void in(Danh_Sach L);


int main()
  { //Chuong trinh chinh dethu nghiem cac ham da viet tai day
  	Danh_Sach L = L_KhoiTao();
  	L_ChenPTDau(L,1);// 1
  	L_ChenPTDau(L,2);// 2->1
	cout << (L_KTRong(L) ? "Rong!\n" : "Khong rong!\n");
  	L_ChenPTDau(L,3);// 3->2->1
  	Danh_Sach P = L->LK_Sau;// p = &2 = 2
  	float k;
  	cin >> k;
  	L_ChenPTGiua(L,P,k);
  	in(L);
  	P = P->LK_Sau;//p = &3 = 2;
  	cout << "\nPhan tu dau co gia tri la: " << L_XemPTDau(L);
  	cout << "\nPhan tu cuoi co gia tri la: " << L_XemPTCuoi(L);
  	cout << "\nPhan tu bi xoa khoi mang la: " << L_XoaPTDau(L,P);
  	cout << "\nDanh sach sau khi xoa:";in(L);
  	
  	L_HuyBo(L);
  };
  
/*Dinh nghia các ham tai day */
Danh_Sach L_KhoiTao()
{
	return NULL;
};
void L_HuyBo(Danh_Sach &L){
	while(L!=NULL)
	{
		Danh_Sach tmp = L;
		L = L->	LK_Sau;
		delete tmp;
	}
};
bool L_KTRong(Danh_Sach L){
	return L == NULL;
};
Pt L_XemPTDau(Danh_Sach L){
	return L->ND;
};
Pt L_XemPTCuoi(Danh_Sach L){
	Danh_Sach p = L;
	while(p->LK_Sau!=NULL)
	{
		p=p->LK_Sau;
	}
	return p->ND;
};
void L_ChenPTDau(Danh_Sach &L, Pt X){ 
	Danh_Sach k = new Nut();
	k->ND = X;
	k->LK_Truoc = NULL;
	k->LK_Sau = L;
	if (L != NULL)
		 L->LK_Truoc = k;
    L = k;
};
void L_ChenPTGiua(Danh_Sach &L, Danh_Sach P, Pt X){ 
	Danh_Sach k = new Nut();
	k->ND = X;
	k->LK_Sau = NULL;
	k->LK_Truoc = NULL;
	if (P == L)
    {
        k->LK_Truoc = NULL;
        k->LK_Sau   = L;
        L->LK_Truoc = k;
        L = k;
    }
    else
    {
    	k->LK_Sau = P;
		P->LK_Truoc->LK_Sau = k;
		k->LK_Truoc = P->LK_Truoc;
		P->LK_Truoc = k;
	}	
};
Pt L_XoaPTDau(Danh_Sach &L, Danh_Sach P){
	Danh_Sach v = P;
	Danh_Sach u = v->LK_Truoc;
	Danh_Sach w = v->LK_Sau;
	
	if(u!=NULL)
	u->LK_Sau = w;
	else
	L = w;
	
	if(w!=NULL)
	w->LK_Truoc = u;
	
	w = P;
	Pt gt = w->ND;
	delete w;
	return gt;
};
void in(Danh_Sach L)
{
	Danh_Sach q = L;
	while(q!=NULL)
	{
		cout << q->ND << " ";
		q=q->LK_Sau;
	}
}

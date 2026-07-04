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
Pt L_XemPT(Danh_Sach L); //lay ra noi dung cua phan tu dau tien cua dah sach L
void L_ChenPTDau(Danh_Sach &L, Pt X); //Chen them phan tu co noi dung X vao vi tri dau tien cua danh sach L
Pt L_XoaPTDau(Danh_Sach &L,Pt &X); //lay noi dung phan tu dau tien trong danh sach L, sau do xoa phan tu do khoi danh sach
/* Các hàm khó */
void L_DuyetDS(Danh_Sach L); //In ra màn hinh lan luot noi dung cua cac phan tu trong danh sach L
void L_ChenPT(Danh_Sach &L, Danh_Sach P, Pt X); //Chen phan tu co noi dung X vao vi tri truoc phan tu duoc tro boi P trong danh sach L
Pt L_XoaPT(Danh_Sach &L, Danh_Sach P); //lay ra noi dung cua phan tu thu duoc tro boi P, sau do xoa phan tu P khoi danh sach L

int main()
  { //Chuong trinh chinh dethu nghiem cac ham da viet tai day
	Danh_Sach L = L_KhoiTao();
	cout << (L_KTRong(L) ? "DS RONG!" : "DS KHONG RONG!");
	
	int n;
	cout << "\nSo phan tu muon nhap: "; cin >> n;
	for(int i = 0; i < n;i++)
	{
		int k; 
		cin >> k;//1 2 3 4 5
		L_ChenPTDau(L,k);// 5->4->3->2->1->NULL
	}
	cout << (L_KTRong(L) ? "DS RONG!" : "DS KHONG RONG!");
	cout << "\nGia tri dau tien cua danh sach la: " << L_XemPT(L);
	Pt x;
	cout << "\nPhan tu dau bi lay ra la: " << L_XoaPTDau(L,x);
	
	cout << "\nDuyet danh sach: ";
	L_DuyetDS(L);
	
	Danh_Sach P = L->LK->LK;
	if (P != NULL)
    {
        cout << "\nChen 99 vao truoc phan tu: " << P->ND;
        L_ChenPT(L, P, 99);
        cout << "\nDanh sach sau khi chen: ";
        L_DuyetDS(L);
    }
    
    if (P != NULL)
    {
        cout << "\n\nXoa phan tu: " << P->ND;
        Pt x = L_XoaPT(L, P);
        cout << "\nGia tri da xoa: " << x;
        cout << "\nDanh sach sau khi xoa: ";
        L_DuyetDS(L);
    }
	L_HuyBo(L);
  };
  
/*Dinh nghia các ham tai day */
Danh_Sach L_KhoiTao()
  { 
  	return NULL;
  };
void L_HuyBo(Danh_Sach &L)
  {
  	while(L != NULL)
  	{
  		Danh_Sach tmp = L;
  		L = L -> LK ;
  		delete tmp;
	}
  };
bool L_KTRong(Danh_Sach L)
  {
  	return (L == NULL);
  };
Pt L_XemPT(Danh_Sach L)
  {
  	return L->ND;
  };
void L_ChenPTDau(Danh_Sach &L, Pt X)
  {
  	Danh_Sach p = new Nut();
  	p->ND = X;
  	p -> LK = L;
  	L = p;
  };
Pt L_XoaPTDau(Danh_Sach &L, Pt &X)
  {
  	X = L->ND;
  	if(L == NULL)
  		return -1;
  	else if(L->LK==NULL)
  	{
	  	delete L;
  		L = NULL;
  		return X;
	}
	else
	{
		Danh_Sach q = L;
	  	L = L -> LK;
	  	delete q;
	  	return X;
	}
  };
void L_DuyetDS(Danh_Sach L)
{
	Danh_Sach p = L;
	while(p!=NULL)
	{
		cout << p->ND << " ";
		p=p->LK;
	}
};
void L_ChenPT(Danh_Sach &L, Danh_Sach P, Pt X)
{
	Danh_Sach k = new Nut();
  	k->ND = X;
  	k->LK = NULL;
  	if (P == L)
    {
        k->LK = L;
        L = k;
        return;
    }
  	
  	Danh_Sach q = L;
	while(q != NULL && q->LK!=P)
		q=q->LK;
	if(q->LK==P) // L -> (L1) -> L2(p) // L -> (L1)-> K -> L2(p)
		{
			k->LK = q -> LK;
			q->LK = k;
		}
};
Pt L_XoaPT(Danh_Sach &L, Danh_Sach P)
{
	float gt = P->ND;
	if(L == NULL)
  		return -1;
  	else if (P == L)
    {
        L = L->LK;
        delete P;
        return gt;
    }
	else{
	Danh_Sach q = L;
  	while(q->LK!=P)
		q=q->LK;
	if(q->LK==P)
		{
			q->LK = P->LK;
			delete P;
			P = NULL;
		}
	return gt;
	}
}

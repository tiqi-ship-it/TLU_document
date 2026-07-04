#include <iostream>

using namespace std;

typedef struct PhanTu
   {
	int msv;
	float DKT;
	PhanTu *LK;
   } PT;

typedef PT* LIST;

/*Khai báo các hàm nguyên mau tai dây*/
void KhoiTao(LIST &L); //Khoi tao danh sach rong
void ThemDauDS(LIST &L, int m, float d); //Them mot nut moi tai vi tri dau trong danh sách tro boi L
void DuyetDS(LIST L); //In ra man hinh noi dung cac nut cua danh sach L
LIST sapxeptang(LIST L); //ham sap xep
LIST ghep(LIST L, LIST K); //ham ghep

/*Chuong trinh chinh viet tai day*/
int main()
{
	LIST L;
	KhoiTao(L);
	
	int n=8;
	
	int m[]={1,2,8,3,7,6,4,5};
	float d[]={5.6,8.5,9.3,5,9.5,9.7,6,4.5};
	for(int i=0;i<n;i++)
	{
		ThemDauDS(L,m[i],d[i]);
	}
	cout << "Danh sach t1:";
	cout << "\nMaSV\tDiemKT\n";
	DuyetDS(L);
	
	LIST K;
	KhoiTao(K);
	
	int u = 5;
	int o[]={5,6,8,4,3};
	float p[]={7.5,4.3,10,8.5,5.6};
	for(int i=0;i<u;i++)
	{
		ThemDauDS(K,o[i],p[i]);
	}
	cout << "\nDanh sach t2:";
	cout << "\nMaSV\tDiemKT\n";
	DuyetDS(K);
	
	L = sapxeptang(L);
	cout << "\nDanh sach t1 sau khi sap xep:";
	cout << "\nMaSV\tDiemKT\n";
	DuyetDS(L);
	
	LIST G = ghep(L,K);
	cout << "\nDanh sach sau khi ghep va sap xep:";
	cout << "\nMaSV\tDiemKT\n";
	DuyetDS(G);
	return 0;
}

/*Dinh nghia các ham tai day */
void KhoiTao(LIST &L)
{
	L = NULL;
}

void ThemDauDS(LIST &L, int m, float d)
{
	LIST P;
	P = new PT;
	P->msv = m;
	P->DKT = d;
	P->LK = L;
	L = P;
}

void DuyetDS(LIST L)
{
	LIST P = L;
	while(P != NULL)
	{
		cout << P->msv << "\t" << P->DKT << endl;
		P = P->LK;
	}
}

LIST sapxeptang(LIST L) {
    if (L == NULL || L->LK == NULL) return L;

    bool swap;
    do {
        swap = false;
        LIST p = L;
        while (p->LK != NULL) {
            if (p->msv > p->LK->msv) {
                int tg = p->msv;
                p->msv = p->LK->msv;
                p->LK->msv = tg;
                swap = true;
                
                float Diem = p->DKT;
                p->DKT      = p->LK->DKT;
                p->LK->DKT  = Diem;
            }
            p = p->LK;
        }
    } while(swap);
    
    return L;
}

LIST ghep(LIST L, LIST K)
{
	if (L == NULL) return K;
    if (K == NULL) return L;
	
	LIST p = L;
	while(p->LK!=NULL)
		p=p->LK;
	p->LK = K;
	
	L = sapxeptang(L);
	return L;
}



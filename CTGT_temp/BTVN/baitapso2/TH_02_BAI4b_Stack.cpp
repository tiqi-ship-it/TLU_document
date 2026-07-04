/*Cac khai bao */
#include <iostream>
using namespace std;

typedef float Pt;
typedef struct Nt
  { Pt ND;
    Nt* LK;
  } Nut;
typedef Nut* Ngan_Xep;

/*Khai báo các hàm nguyên mau tai dây*/
Ngan_Xep S_KhoiTao(); //Khoi tao mot ngan xep rong (nul)
void V_HuyBo(Ngan_Xep &S); //Xoa bo mot ngan xep S cho truoc: giai phong bo nho
bool S_KTRong(Ngan_Xep S); //Kiem tra xem ngan xep S co rong (True) hay khong (False)
void S_DayVao(Ngan_Xep &S, Pt X); //Chen them (day vao) phan tu co noi dung X vao vi tri dinh cua ngan xep S
Pt S_LayRa(Ngan_Xep &S); //lay noi dung phan tu tren dinh cua ngan xep S, sau do xoa phan tu do khoi ngan xep
void in(Ngan_Xep S);

int main()
  { //Chuong trinh chinh dethu nghiem cac ham da viet tai day
  	Ngan_Xep S = S_KhoiTao();
  	cout << (S_KTRong(S) ? "NX RONG!" : "NX KHONG RONG!");
  	
  	int n;
  	cout << "\nso phan tu muon day them vao la:";cin >> n;
  	
  	for(int i = 0; i < n;i++)
  	{
  		float k;
  		cin >> k;
  		S_DayVao(S,k);
	}
	
	cout << (S_KTRong(S) ? "NX RONG!" : "NX KHONG RONG!");
	cout << endl;
	cout << "Ngan xep hien tai la: ";
	in(S);
	
	cout << "\nPhan tu bi lay ra trong ngan xep la: " << S_LayRa(S);
	
	cout << "\nNgan xep sau khi bi lay ra la: ";
	in(S);
  	V_HuyBo(S);
  };
  
/*Dinh nghia các ham tai day */
Ngan_Xep S_KhoiTao(){
	return NULL;
};
void V_HuyBo(Ngan_Xep &S){
	while(S != NULL)
  	{
  		Ngan_Xep tmp = S;
  		S = S -> LK ;
  		delete tmp;
	}
};
bool S_KTRong(Ngan_Xep S){
	return (S==NULL);
};
void S_DayVao(Ngan_Xep &S, Pt X){
	Ngan_Xep p = new Nut();
  	p->ND = X;
  	p -> LK = S;
  	S = p;
};
Pt S_LayRa(Ngan_Xep &S){
	float X = S->ND;
  	if(S == NULL)
  		return 0;
  	else if(S->LK==NULL)
  	{
	  	delete S;
  		S = NULL;
  		return X;
	}
	else
	{
		Ngan_Xep q = S;
	  	S = S -> LK;
	  	delete q;
	  	return X;
	}
};
void in(Ngan_Xep S)
{
	Ngan_Xep p = S;
	while(p!=NULL)
	{
		cout << p->ND << " ";
		p=p->LK;
	}
};

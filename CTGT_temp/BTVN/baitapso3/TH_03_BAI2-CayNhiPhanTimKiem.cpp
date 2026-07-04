/*Cac khai bao */
#include <iostream>
using namespace std;

typedef float Pt;
typedef struct Nt
  { Pt ND;
    Nt* LK_Trai;
    Nt* LK_Phai;
  } Nut;
typedef Nut* Tree;

/*Khai báo các hàm nguyên mau tai dây*/
Tree T_KhoiTao(); //Khoi tao mot cay nhi phan rong (nul)
void T_XoaNutLa(Tree &T);//Xoa và giai phong bo nho voi nut T, biet chac chan T la nut la
void T_ThemNutLa(Tree &T, Pt X);//Biet chac chan T ==Null; Xin cap phat bo nho cho T va gan gia tri noi dung X, cac lien ket Null cho nut T moi
void T_HuyBo(Tree &T);//Xoa bo mot cay nhi phan T khong rong cho truoc: Neu T co cay con thi goi de quy den chính no de xoa cay con; cuoi cung goi den ham T_XoaNutLa de xoa nut goc T
bool T_KTRong(Tree T); //Kiem tra xem cay nhi phan T co rong (True) hay khong (False)
bool T_KTTonTai(Tree T, Pt X); //Kiem tra xem cay nhi phan T co ton tai nut có gia tri X (True) hay khong (False)
int pt(Tree &T);
void T_ThemNut(Tree &T, Pt X); //Biet chac chan cay T khong co nut X; Chen them nut co noi dung X vao vi tri phu hop tren T: Neu T rong thì goi ham T_ChenNutLa, neu khong goi de quy chinh no de chen vao cay con trai hoac cay con phai tuy thuoc gia tri X
void T_XoaNut(Tree &S, Pt X); //Biet chac chan cay T co nut X; Xoa bo nut co noi dung X khoi cay T. Chu y su dung ham T_XoaNutLa
void in(Tree T);
int main()
  { //Chuong trinh chinh de thu nghiem cac ham da viet tai day
  	Tree t = T_KhoiTao();
  	
  	cout << (T_KTRong(t) ? "Do thi rong!" : "Do thi khong rong!") << endl;
  	T_ThemNutLa(t,14);
  	T_ThemNut(t,23);
  	T_ThemNut(t,25);
  	T_ThemNut(t,15);
  	T_ThemNut(t,12);
  	T_ThemNut(t,13);
  	T_ThemNut(t,9);
  	T_ThemNut(t,11);
  	T_ThemNut(t,8);
  	T_ThemNut(t,2);
  	T_ThemNut(t,1);
  	T_ThemNut(t,13);
  	T_ThemNut(t,5);
  	T_ThemNut(t,7);
 
  	cout << "Do thi sau khi them: ";in(t); 
  	cout << endl << (T_KTTonTai(t,4) ? "Do thi xuat hien phan tu "  : "Do thi khong xuat hien phan tu ") << 4 << endl;
  	
  	cout << "Xoa noi dung 8";
  	T_XoaNut(t,8);
  	
  	cout << "\nDo thi cay sau khi xoa noi dung 8: ";in(t);
  	
  	T_HuyBo(t);
  };
  
/*Dinh nghia các ham tai day */
Tree T_KhoiTao(){
	return NULL;
};
void T_XoaNutLa(Tree &T){
	if(T == NULL) return;
	delete T;
	T = NULL;
};
void T_ThemNutLa(Tree &T, Pt X){
	T = new Nut();
	T->ND = X;
	T->LK_Trai = NULL;
	T->LK_Phai = NULL;
};
void T_HuyBo(Tree &T){
	if(T==NULL) return;
	T_HuyBo(T->LK_Trai);
	T_HuyBo(T->LK_Phai);
	T_XoaNutLa(T);
};
bool T_KTRong(Tree T){
	return (T==NULL);
};
bool T_KTTonTai(Tree T, Pt X){
	if(T==NULL) return false;
	if(T->ND == X) return true;
	if(X<T->ND) return T_KTTonTai(T->LK_Trai,X);
	else return T_KTTonTai(T->LK_Phai,X);
};
void T_ThemNut(Tree &T, Pt X){
	if(T==NULL) T_ThemNutLa(T,X);
	else if(X < T->ND) T_ThemNut(T->LK_Trai,X);
	else if(X > T->ND) T_ThemNut(T->LK_Phai,X);
};

int pt(Tree &T){
	if(T->LK_Trai == NULL)
	{
		Pt gt = T->ND;
		Tree nut = T;
		T=T->LK_Phai;
		delete nut;
		return gt;
	}
	return pt(T->LK_Trai);
};

void T_XoaNut(Tree &S, Pt X){
	if(S == NULL) return;
	if(S->ND < X) T_XoaNut(S->LK_Phai,X);
	else if(S->ND > X) T_XoaNut(S->LK_Trai,X);
	else{
		if(S->LK_Trai == NULL && S->LK_Phai == NULL)
			T_XoaNutLa(S);
		else if(S->LK_Trai == NULL) // LK PHAI != NULL
		{
			Tree t = S;
			S=S->LK_Phai;
			delete t;
		}
		else if(S->LK_Phai == NULL) // LK Trai != NULL
		{
			Tree t = S;
			S=S->LK_Trai;
			delete t;
		}
		else{
			S->ND = pt(S->LK_Phai);
		}
	}
};

void in(Tree T)
{
	if(T != NULL)
	{
		in(T->LK_Trai);
		cout << T->ND << " ";
		in(T->LK_Phai);
	}
}

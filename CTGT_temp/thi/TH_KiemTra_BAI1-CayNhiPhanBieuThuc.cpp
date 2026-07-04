#include <iostream>
#include <cmath>
using namespace std;

/*Cac khai bao */
typedef char Pt;
typedef struct Nt
  { Pt ND;
    Nt* LK_Trai;
    Nt* LK_Phai;
  } Nut;
typedef Nut* BieuThuc;

/*Khai báo các hàm nguyên mau tai dây*/
BieuThuc KhoiTao(); //Khoi tao mot cay nhi phan BT rong (nul)
void ThemNutLa(BieuThuc &B, Pt X);
void TaoCayBT(BieuThuc &B, Pt *X,int n,int i);
void DuyetGiua(BieuThuc B);
void DuyetTruoc(BieuThuc B);
void DuyetSau(BieuThuc B);
int GiaTri(BieuThuc B);

/*Chuong trinh chinh*/
int main()
  { 
    BieuThuc B = KhoiTao();
    
    //thay doi gia tri
    Pt X[]={'B','+','7','^','B','B','5','2'};
    //x duyet tu 0 nhung i = 1 -> index 0 = B
    int n=7,i=1;
    TaoCayBT(B,X,n,i);

    cout<<"Bieu thuc trung to la:"<<endl;
	DuyetGiua(B);

    cout<<endl<<"Gia tri bieu thuc la: "<<GiaTri(B)<<endl;
    
	cout<<"Bieu thuc hau to la:"<<endl;
	DuyetSau(B);
	cout<<"\nBieu thuc tien to la:"<<endl;
	DuyetTruoc(B);
	
    return 0;
  };
  
/*Dinh nghia các ham tai day */
BieuThuc KhoiTao(){ 
  return (NULL);
  }
  
void ThemNutLa(BieuThuc &B, Pt X){
	B = new Nut;
	B->ND=X;
	B->LK_Trai=NULL;
	B->LK_Phai=NULL;
}
  
void TaoCayBT(BieuThuc &B, Pt *X, int n, int i)
  { 
  	ThemNutLa(B,X[i]);
    if ((X[i*2]!='B')&&(i*2<=n))
	  TaoCayBT(B->LK_Trai,X,n,i*2);
	if ((X[i*2+1]!='B')&&(i*2+1<=n))
	  TaoCayBT(B->LK_Phai,X,n,i*2+1);
	/*
	themnutla(-) i = 1
	- if x[2] != && 2 < n =-> left
		- themnutla(*)
		- if x[4] != && 4 < n =-> left
			-themnutla(+)
			- if x[8] != && 8 < n =-> left
				-themnutla(5)
				- false
				- false
			- if x[9] != && 9 < n =-> right
				-themnutla(7)
				- false
				- false
		- if x[5] != && 5 < n =-> right
			-themnutla(3)
			- false
			- false
	- if x[3] != && 3 < n =-> right
		- themnutla(/)
		- if x[6] != && 6 < n =-> left
			- themnut(8)
			- false
			- false
		- if x[7] != && 7 < n =-> right
			-themnut(2)
			-false
			-false
	*/
  };
  
void DuyetGiua(BieuThuc B){
	if(B!=NULL){
		//them ham
		bool daungoac = (B->LK_Trai!=NULL && B->LK_Phai!=NULL);
		if(daungoac) cout << "(";
		DuyetGiua(B->LK_Trai);
		cout<<B->ND<<" ";
		DuyetGiua(B->LK_Phai);
		if(daungoac) cout << ")";
	}
}

int GiaTri(BieuThuc B)
  { if (B->LK_Phai==NULL && B->LK_Trai==NULL)
        return (B->ND-'0');
    else if (B->ND=='+')
        return (GiaTri(B->LK_Trai)+GiaTri(B->LK_Phai));
        
    //them bieu thuc
    else if (B->ND=='-')
        return (GiaTri(B->LK_Trai)-GiaTri(B->LK_Phai));
    else if (B->ND=='*')
        return (GiaTri(B->LK_Trai)*GiaTri(B->LK_Phai));
    else if (B->ND=='/')
        return (GiaTri(B->LK_Trai)/GiaTri(B->LK_Phai));
    else if (B->ND == '^')
    	return pow(GiaTri(B->LK_Trai),GiaTri(B->LK_Phai));
    return 0;
  }
  
void DuyetTruoc(BieuThuc B)
  {
  	//them ham
  	if(B!=NULL){
		cout<<B->ND<<" ";
		DuyetTruoc(B->LK_Trai);
		DuyetTruoc(B->LK_Phai);
	}
  }
	
    
void DuyetSau(BieuThuc B)
  {
  	//them ham
  	if(B!=NULL){
		DuyetSau(B->LK_Trai);
		DuyetSau(B->LK_Phai);
		cout<<B->ND<<" ";
	}
  }
  

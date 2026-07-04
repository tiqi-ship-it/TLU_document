/*Cac khai bao */
#include <iostream>
#include <vector>
using namespace std;

typedef float Pt;
typedef struct VT
{ 	
	int Kt;
    int Max;
	Pt *DS;
}Vec_To;


/*Khai báo các hàm nguyên mau tai dây*/
Vec_To V_KhoiTao(int t); //Xin cap phat bo nho và khoi tao mot vector rong
void V_HuyBo(Vec_To &V); //Xoa bo mot vector, giai phong bo nho
Vec_To V_SaoChep(Vec_To V); //Tao mot vecto moi có noi dung sao chep tu vector V
bool V_KTRong(Vec_To V); //Kiem tra xem vector V co rong (True) hay khong (False)
int V_KichThuoc(Vec_To V); //Tra lai kich thuoc cua vector V
Pt V_XemPT(Vec_To V, int t); //In ra noi dung cua phan tu thu t cua vector V
void V_CapNhat(Vec_To &V, int t, Pt X); //Thay gia tri phan tu thu t cua vector V voi noi dung moi la X
void V_MoRongKT(Vec_To &V); //Tang kich thuoc toi da Max cua vector V them 1 phan tu moi
void V_ChenPTCuoi(Vec_To &V, Pt X); //Neu kich thuoc cua vector V day (tran) thi tang khich thuoc cua V them 1. Sau do, chen them phan tu co noi dung X vao cuoi vector V
void V_ChenPT(Vec_To &V, int t, Pt X); //Neu kich thuoc cua vector V day (tran) thi tang khich thuoc cua V them 1. Sau do, chen them phan tu co noi dung X vao vi tri thu t cua vector V
void V_XoaPTCuoi(Vec_To &V, Pt &X); //Neu vector V khong rong thi: lay noi dung phan tu cuoi cua vector V gui vao X, sau do xoa phan tu cuoi do
void V_XoaPT(Vec_To &V, int t, Pt &X); //Neu vector V khong rong thi: lay noi dung phan tu vi tri thu t cua vector V gui vao X, sau do xoa phan tu thu t do
void in(Vec_To &V);
int main()
  { //Chuong trinh chinh viet tai day
  	int n;
  	cout << "N = ";cin >> n;
  	Vec_To V = V_KhoiTao(n);
  	Pt X,Y;
  	for(int i = 0; i < n;i++)
  	{
  		float k;
  		cin >> k;
  		V_ChenPTCuoi(V, k);
	}
  	V_CapNhat(V,0,7);
  	V_ChenPT(V,2,11);
  	V_XoaPTCuoi(V,X);
  	V_XoaPT(V,2,Y);
  	cout << "Mang V: ";
  	in(V);

  	Vec_To VCT = V_SaoChep(V);
	cout << "\nMang VCT: ";
	in(VCT);
	
  	cout << "\nKich thuoc mang V: " << V_KichThuoc(V);
  	cout << endl << (V_KTRong(V) ? "Khong" : "Co");
  	
  	delete[] V.DS;
  };
  
/*Dinh nghia các ham tai day */
Vec_To V_KhoiTao(int t)
  {
  	Vec_To V;
	V.Kt = 0;
	V.Max = t;
	V.DS = new float[V.Max];
	return V;
  };
  
void V_HuyBo(Vec_To &V)
  {
  	delete[] V.DS;
  };
  
Vec_To V_SaoChep(Vec_To V)
  {
  	Vec_To VCT;
  	VCT.Kt = V.Kt;
  	VCT.Max = V.Max;
  	VCT.DS = new float[VCT.Max];
  	for(int i = 0; i < V.Kt;i++)
  		VCT.DS[i] = V.DS[i];
	return VCT;
  };
  
bool V_KTRong(Vec_To V)
  {
  	return (V.Kt == 0);
  };
  
int V_KichThuoc(Vec_To V)
  {
  	return V.Kt;
  };
  
Pt V_XemPT(Vec_To V, int t)
  {
  	return V.DS[t];
  };
  
void V_CapNhat(Vec_To &V, int t, Pt X)
  {
  	V.DS[t] = X;
  };
  
void V_MoRongKT(Vec_To &V)
  {
    float * old = V.DS;
    V.DS = new float[V.Max+1];
    for (int i = 0; i < V.Kt; i++)
        V.DS[i] = old[i];
    
    delete[] old;
    
    V.Max = V.Max+1;
  };
  
void V_ChenPTCuoi(Vec_To &V, Pt X)
  {
  	if(V.Kt == V.Max)
  		V_MoRongKT(V);
  	V.DS[V.Kt] = X;
  	V.Kt++;
  };
  
void V_ChenPT(Vec_To &V, int t, Pt X)
  {
  	if(V.Kt == V.Max)
  		V_MoRongKT(V);
  	for (int i = V.Kt; i > t; i--)
        V.DS[i] = V.DS[i - 1];
    V.DS[t] = X;

    V.Kt++;
  };
  
void V_XoaPTCuoi(Vec_To &V, Pt &X)
  {
  	if(V.Kt == 0)
        return;
    
    X = V.DS[V.Kt - 1];
    V.Kt--;
  };
  
void V_XoaPT(Vec_To &V, int t, Pt &X)
  {
  	if(V.Kt == 0)
        return;
        
    X = V.DS[t];
  	for (int i = t; i < V.Kt - 1; i++)
        V.DS[i] = V.DS[i + 1];
    V.Kt--;
  };
  
void in(Vec_To &V)
  {
  	for(int i = 0; i < V.Kt;i++)
  	{
  		cout << V.DS[i] << " ";
	}
  };


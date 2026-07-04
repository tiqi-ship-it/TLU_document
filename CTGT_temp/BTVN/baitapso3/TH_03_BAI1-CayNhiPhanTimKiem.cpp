/*Cac khai bao */
#include <iostream>
using namespace std;
typedef int T;
struct BinaryNode
  { T elem;
    BinaryNode* left;
    BinaryNode* right;
  };
struct BinarySearchTree
  { BinaryNode * root;
  };

/*Khai báo các hàm nguyên mau tai dây*/
void bstInit(BinarySearchTree & t);	//Khoi tao mot cay nhi phan rong (nul)
void bstDestroy(BinarySearchTree & t); //Xoa bo mot cay nhi phan t cho truoc: giai phong bo nho
void bstMakeEmpty(BinarySearchTree & t); 
bool bstIsEmpty(BinarySearchTree & t); //Kiem tra xem cay nhi phan t co rong (True) hay khong (False)
void bstMakeEmpty(BinaryNode * & t); //xóa toàn bo các nút c?a cây
BinaryNode * bstFindMin(BinaryNode * t); //Lay ra dia chi nut có gia tri nho nhat - nut trai nhat
T bstFindMin(BinarySearchTree & t);//Lay ra noi dung nut co gia tri be nhat
BinaryNode * bstFindMax(BinaryNode * t);//Lay ra dia chi nut có gia tri lon nhat - nut phai nhat
T bstFindMax(BinarySearchTree & t);//Lay ra noi dung nut co gia tri lon nhat
bool bstContains(BinaryNode * t, T x); //Kiem tra xem cay nhi phan t co ton tai nut co gia tri x (True) hay khong (False)
void bstInsert(BinarySearchTree & t, T x); //Chen them phan tu co noi dung X vao vi tri phu hop tren cay t
void bstinsert(BinaryNode * & t, T x);
void bstRemove(BinarySearchTree & t, T x); //Xoa nut co noi dung x tren cay t
void bstremove(BinaryNode * & t, T x);

void in(BinarySearchTree t);
void in1(BinaryNode *t);

int main()
  { //Chuong trinh chinh de thu nghiem cac ham da viet tai day
  	/*Tu ve ra giay mot cay nhi phan tim kiem, sau do thuc hien viec tao cay va cac thao tac khac*/
  	BinarySearchTree t;
  	bstInit(t);
  	cout << (bstIsEmpty(t) ? "Do thi rong!" : "Do thi khong rong!") << endl;
  	
  	bstInsert(t,2);
  	bstInsert(t,7);
  	bstInsert(t,1);
  	bstInsert(t,4);
  	bstInsert(t,9); 
  	cout << "do thi cay hien tai: ";in(t);
  	cout << "\nSo be nhat trong cay: " << bstFindMin(t);
  	cout << "\nSo lon nhat trong cay: " << bstFindMax(t);
  	
  	cout << endl << (bstContains(t.root,4) ? "Do thi xuat hien phan tu "  : "Do thi khong xuat hien phan tu ") << 4 << endl; 
  	
  	cout << "Xoa noi dung 9";
  	bstRemove(t,9);
  	
  	cout << "\nDo thi cay sau khi xoa noi dung 9: ";in(t);
  	
  	bstDestroy(t);
  	cout << "\nDo thi sau khi xoa: ";in(t);
  };
  
/*Dinh nghia các ham tai day */
void bstInit(BinarySearchTree & t){
	t.root = NULL;
};
void bstDestroy(BinarySearchTree & t){
	bstMakeEmpty(t.root);
};
bool bstIsEmpty(BinarySearchTree & t){
	return (t.root == NULL);
};
void bstMakeEmpty(BinaryNode * & t){
	if(t == NULL) return;
	bstMakeEmpty(t->left);
	bstMakeEmpty(t->right);
	delete t;
	t = NULL;
};
T bstFindMin(BinarySearchTree & t){
	BinaryNode * v = bstFindMin(t.root);
	return v->elem;
};
T bstFindMax(BinarySearchTree & t)
{
	BinaryNode * v = bstFindMax(t.root);
	return v->elem;
};
BinaryNode * bstFindMin(BinaryNode * t){
	if(t==NULL)	return NULL;
	if(t->left == NULL) return t;
	
	return bstFindMin(t->left);
};
BinaryNode * bstFindMax(BinaryNode * t){
	if(t==NULL)	return NULL;
	if(t->right == NULL) return t;
	
	return bstFindMax(t->right);
};
bool bstContains(BinaryNode * t, T x){
	if(t == NULL) return false;
	if(t->elem == x) return true;
	if(t->elem > x) return bstContains(t->left,x);
	if(t->elem < x) return bstContains(t->right,x);
};
void bstInsert(BinarySearchTree & t, T x){
	bstinsert(t.root,x);
};
void bstinsert(BinaryNode * & t, T x){
	if(t == NULL)
	{
		t = new BinaryNode();
		t->elem = x;
		t->right = NULL;
		t->left = NULL;
	}
	else if(t->elem > x) bstinsert(t->left,x);
	else if(t->elem < x) bstinsert(t->right,x);
};
void bstRemove(BinarySearchTree & t, T x) {
	bstremove(t.root, x);	
}
void bstremove(BinaryNode * & t, T x){
	if(t==NULL) return;
	if(x < t->elem) bstremove(t->left,x);
	else if(x > t->elem) bstremove(t->right,x);
	else if(t->left != NULL && t->right!= NULL)
	{
		t->elem = bstFindMin(t->right)->elem;
		bstremove(t->right,t->elem);
	}
	else { 
	BinaryNode * old = t;
	t = (t->left != NULL) ? t->left : t->right;
	delete old;
	}
};
void in(BinarySearchTree t){
	in1(t.root);
	cout << endl;
};
void in1(BinaryNode *t){
	if(t!= NULL){
		in1(t->left);
		cout << t->elem << " ";
		in1(t->right);
	}
};
// (1) g(2) (4) (7) (9)

/*
	in1(2)
		- in(1)
			- NULL
			- cout << 1;
			- NULL;
		- cout << 2;
		- in(7)
			- in(4)
				- NULL;
				- cout << 4;
				- NULL;
			- cout << 7;
			- in(9)
				- NULL;
				- cout << 9;
				- NULL;
*/
	

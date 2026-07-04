// Thuc hanh ngan xep
#include <iostream>

using namespace std;

typedef int T;

struct Stack
{
	T * theArray;   // Con tro toi mang chua cac phan tu
	int topOfStack;	// Vi tri cua phan tu nam o dinh ngan xep
};

// Ham khoi tao (capacity la dung luong cua ngan xep)
void stackInit(Stack & stack, int capacity = 100);

// Ham huy
void stackDestroy(Stack & stack);

// Kiem tra ngan xep rong
bool stackIsEmpty(Stack & stack);

// Tra ve kich thuoc cua ngan xep (so phan tu hien co)
int stackGetSize(Stack & stack);

// Chen phan tu e vao dinh ngan xep
void stackPush(Stack & stack, T e);

// Xoa phan tu o dinh ngan xep
void stackPop(Stack & stack);

// Tra ve phan tu o dinh ngan xep (nhung khong xoa)
T stackTop(Stack & stack);

// YEU CAU THUC HANH
//   1. Khai bao ham in tat ca cac phan tu trong ngan xep len man hinh
//   2. Khai bao ham kiem tra xem mot gia tri x co trong ngan xep hay khong

/* y tuong
	in tu dinh -> 5
				  6
				  8
				  9
				  10
		5->6->8->9->10
		top ?
		
 	nghia la in tu top ve dau(int i = top; i >= 0; i++)
*/
// VIET CODE CUA BAN O DAY
// ...

void outpt(Stack s);

bool ktra(Stack s, int x, int &i_2);







int main()
{	
	Stack s;
	stackInit(s);
	
	// YEU CAU THUC HANH
	//   1. Viet code kiem tra ngan xep co dang rong hay khong
	//   2. Viet code chen vao ngan xep mot so phan tu
	//   3. Viet code in tat ca cac phan tu trong ngan xep len man hinh
	//   4. Viet code nhap vao x roi kiem tra x co trong ngan xep hay khong
	//   5. Viet code rut tung phan tu ra khoi ngan xep cho den khi ngan xep rong
	//   6. Viet code kiem tra xem ngan xep da rong hay chua
	
	// VIET CODE CUA BAN O DAY
	// ...
//   1. Viet code kiem tra ngan xep co dang rong hay khong	
	cout << (stackIsEmpty ? "DS RONG!" : "DS KHONG RONG!");

//   2. Viet code chen vao ngan xep mot so phan tu
	int k;
	cout << "\nSo phan tu muon chen: "; cin >> k;
	for(int i = 0; i < k;i++)
	{
		int o;
		cin >> o;  
		stackPush(s,o); // 1 2 3 4 5
		// top[4] = 5
	}

//   3. Viet code in tat ca cac phan tu trong ngan xep len man hinh
	if (!stackIsEmpty(s)) {
		outpt(s);
    }
	
//   4. Viet code nhap vao x roi kiem tra x co trong ngan xep hay khong
	int x; 
	cout << "Phan tu can tim: "; cin >> x;
	int i_2 = -1;
	if(ktra(s,x,i_2))
		cout << "x o vi tri " << i_2 << " trong ngan xep";
	else
		cout << "x khong co trong ngan xep";

//   5. Viet code rut tung phan tu ra khoi ngan xep cho den khi ngan xep rong
	while(s.topOfStack>-1)
	{	
		cout << "\nPhan tu bi rut la: " << s.theArray[s.topOfStack];
		stackPop(s);
	}
	
//   6. Viet code kiem tra xem ngan xep da rong hay chua
	cout << endl << (stackIsEmpty ? "DS DA RONG!" : "DS CHUA RONG!");
	return 0;
}





void stackInit(Stack & stack, int capacity)
{
	stack.theArray = new T[capacity]; // Tao mang chua cac phan tu
	stack.topOfStack = -1;            // "= -1" nghia la ban dau ngan xep rong
}

void stackDestroy(Stack & stack)
{
	delete[] stack.theArray; // Xoa mang da duoc cap phat dong trong ham khoi tao
}

bool stackIsEmpty(Stack & stack)
{
	return (stack.topOfStack == -1);
}

int stackGetSize(Stack & stack)
{
	return (stack.topOfStack + 1);
}

void stackPush(Stack & stack, T e)
{
	stack.topOfStack++;
	stack.theArray[stack.topOfStack] = e;
}

void stackPop(Stack & stack)
{
	stack.topOfStack--;
}

T stackTop(Stack & stack)
{
	return stack.theArray[stack.topOfStack];
}

// YEU CAU THUC HANH
//   1. Dinh nghia ham in tat ca cac phan tu trong ngan xep len man hinh
//   2. Dinh nghia ham kiem tra xem mot gia tri x co trong ngan xep hay khong

// VIET CODE CUA BAN O DAY
// ...
void outpt(Stack s)
{
	for(int i = s.topOfStack; i >= 0;i--)
		cout << s.theArray[i] << " ";
	cout << endl;
}

bool ktra(Stack s, int x, int &i_2)
{
	for(int i = s.topOfStack; i >= 0;i--)
		if(s.theArray[i] == x)
		{
			i_2 = i+1;
			return true;
		}
	return false;
}

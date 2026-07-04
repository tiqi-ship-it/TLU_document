#include <iostream>
using namespace std;

struct AVLNode{
	int elem;
	AVLNode *left;
	AVLNode *right;
	int height;
}Nut;
typedef struct Nut * Cay;

int height(Cay t)
{
	return (t==NULL ? -1 : t->height);
}

void rotatewithleftchild(Cay &t)
{
	
}

int main()
{
	
	return 0;
}

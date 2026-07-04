#include <iostream>
using namespace std;

struct Node{
	int data;
	Node *next;
};

Node * make(int x)
{
	Node *p = new Node();
	
	p->data = x;
	p->next = NULL;
	
	return p;
}

void init(Node *& p)
{
	p = NULL;
}

const int size = 5;
struct table
{
	Node * p[size];
};

void inittable(table &tb)
{
	for(int i = 0; i < size;i++)
	{
		init(tb.p[i]);
	}
}

int func(int x)
{
	return x%size;
}

void push(Node *&L, Node *p)
{
	if(L == NULL)
		L = p;
	else
	{
		Node *k = L;
		while(k->next != NULL)
			k=k->next;
		k->next = p;
	}
}

void add(table &tb, Node *p)
{
	//vi tri
	int vt = func(p->data);
	
	//push vao vt
	push(tb.p[vt],p);
/*
	if(tb.p[vt] == NULL)
	{
		tb.p[vt] = NULL;
	}
*/	
}

void add(table &tb, int x)
{
	//vi tri
	int vt = func(x);
	
	//push vao vt
	push(tb.p[vt],make(x));
}

void in(table tb)
{
	cout << "Size of table: " << size << endl;
	for(int i = 0; i < size;i++)
	{
		cout << "Bucket["<< i << "] = ";
		for(Node *q = tb.p[i]; q!=NULL; q=q->next)
		{
			cout << q->data << " ";
		}
		cout << endl;
	}
}

int main()
{
	table tb;
	inittable(tb);
	
	Node* p1 = make(50);
	Node* p2 = make(73);
	Node* p3 = make(35);
	Node* p4 = make(36);
	Node* p5 = make(64);
	add(tb, p1);
	add(tb,	p2);
	add(tb, p3);
	add(tb, p4);
	add(tb, p5);
	add(tb, make(28));
	
	add(tb,90);
	add(tb,21);
	add(tb,53);
	add(tb,13);
	
	in(tb);
	return 0;
}
